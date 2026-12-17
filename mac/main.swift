// Opening Lab, GPL-3.0-or-later. Local web app and system browser sign-in.
import AppKit
import WebKit
import AuthenticationServices
import CryptoKit

let callbackScheme = "app.openinglab.jp47"
let callbackURI = callbackScheme + "://signin/complete"
let clientID = "opening-lab-jp-47"
func encoded(_ data: Data) -> String {
    data.base64EncodedString().replacingOccurrences(of:"+", with:"-").replacingOccurrences(of:"/", with:"_").replacingOccurrences(of:"=", with:"")
}
func nonce() -> String { encoded(Data((0..<48).map { _ in UInt8.random(in: 0...255) })) }
func challenge(_ verifier: String) -> String {
    encoded(Data(SHA256.hash(data:Data(verifier.utf8))))
}
func authorizationURL(state:String, verifier:String) -> URL {
    var request = URLComponents(string:"https://lichess.org/oauth")!
    request.queryItems = ["response_type":"code","client_id":clientID,"redirect_uri":callbackURI,
        "code_challenge":challenge(verifier),"code_challenge_method":"S256","state":state].map { URLQueryItem(name:$0.key,value:$0.value) }
    return request.url!
}
func verifiedCode(_ url:URL?, state:String) -> String? {
    guard let url=url, url.scheme==callbackScheme, url.host=="signin", url.path=="/complete",
          let items=URLComponents(url:url,resolvingAgainstBaseURL:false)?.queryItems,
          items.filter({$0.name=="state"}).count==1, items.first(where:{$0.name=="state"})?.value==state,
          !items.contains(where:{$0.name=="error"}), items.filter({$0.name=="code"}).count==1,
          let code=items.first(where:{$0.name=="code"})?.value, !code.isEmpty else {return nil}
    return code
}
func exchangeRequest(_ code:String, verifier:String) -> URLRequest {
    var req=URLRequest(url:URL(string:"https://lichess.org/api/token")!)
    req.httpMethod="POST"
    req.setValue("application/x-www-form-urlencoded",forHTTPHeaderField:"Content-Type")
    let params=["grant_type":"authorization_code","client_id":clientID,"redirect_uri":callbackURI,"code":code,"code_verifier":verifier]
    let allowed=CharacterSet.alphanumerics.union(CharacterSet(charactersIn:"-._~"))
    req.httpBody=Data(params.map { $0.key+"="+$0.value.addingPercentEncoding(withAllowedCharacters:allowed)! }.joined(separator:"&").utf8)
    return req
}
final class NoRedirect: NSObject, URLSessionTaskDelegate {
    func urlSession(_ session:URLSession,task:URLSessionTask,willPerformHTTPRedirection response:HTTPURLResponse,newRequest request:URLRequest,completionHandler:@escaping(URLRequest?)->Void){completionHandler(nil)}
}
class Lab: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKScriptMessageHandlerWithReply, ASWebAuthenticationPresentationContextProviding {
    var window:NSWindow!
    var web:WKWebView!
    var auth:ASWebAuthenticationSession?
    var access:String?
    let network:URLSession = {
        let config=URLSessionConfiguration.ephemeral
        config.timeoutIntervalForRequest=18
        config.httpShouldSetCookies=false
        config.urlCache=nil
        return URLSession(configuration:config,delegate:NoRedirect(),delegateQueue:.main)
    }()
    lazy var page:URL = Bundle.main.url(forResource:"index",withExtension:"html")!
    func applicationDidFinishLaunching(_ notification:Notification) {
        let menu=NSMenu()
        let appMenu=NSMenu()
        let appItem=NSMenuItem()
        menu.addItem(appItem)
        appItem.submenu=appMenu
        appMenu.addItem(withTitle:"Quit Opening Lab",action:#selector(NSApplication.terminate(_:)),keyEquivalent:"q")
        let edit=NSMenu(title:"Edit")
        let editItem=NSMenuItem()
        menu.addItem(editItem)
        editItem.submenu=edit
        for (title,key,action) in [("Select All","a","selectAll:"),("Copy","c","copy:"),("Paste","v","paste:"),("Cut","x","cut:")] {
            edit.addItem(withTitle:title,action:NSSelectorFromString(action),keyEquivalent:key)
        }
        NSApp.mainMenu=menu
        let config=WKWebViewConfiguration()
        config.userContentController.addScriptMessageHandler(self,contentWorld:.page,name:"openingLab")
        web=WKWebView(frame:.zero,configuration:config)
        web.navigationDelegate=self
        let screen=NSScreen.main?.visibleFrame.size ?? NSSize(width:1200,height:900)
        let frame=NSRect(x:0,y:0,width:min(1220,screen.width-36),height:min(930,screen.height-65))
        window=NSWindow(contentRect:frame,styleMask:[.titled,.closable,.miniaturizable,.resizable],backing:.buffered,defer:false)
        window.title="Opening Lab"
        window.minSize=NSSize(width:410,height:520)
        window.contentView=web
        window.center()
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps:true)
        web.loadFileURL(page,allowingReadAccessTo:page)
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication)->Bool {true}
    func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor {window}
    func webView(_ webView:WKWebView,decidePolicyFor action:WKNavigationAction,decisionHandler:@escaping(WKNavigationActionPolicy)->Void) {
        if let url=action.request.url {
            if url.isFileURL && url.standardizedFileURL.path==page.standardizedFileURL.path { decisionHandler(.allow);return }
            if action.navigationType == .linkActivated && url.scheme=="https" && ["lichess.org","github.com"].contains(url.host ?? "") {
                NSWorkspace.shared.open(url)
            }
        }
        decisionHandler(.cancel)
    }
    func userContentController(_ controller: WKUserContentController,didReceive message: WKScriptMessage,replyHandler reply:@escaping(Any?,String?)->Void){
        guard message.frameInfo.isMainFrame, message.webView === web, web.url?.standardizedFileURL.path==page.standardizedFileURL.path,
              let body=message.body as? [String:Any],let cmd=body["command"] as? String else {reply(nil,"Invalid request");return}
        switch cmd {
        case "login":
            guard auth==nil else {reply(nil,"Sign-in in progress");return}
            let state=nonce(), verifier=nonce()
            let session=ASWebAuthenticationSession(url:authorizationURL(state:state,verifier:verifier),callbackURLScheme:callbackScheme){ url,err in
                DispatchQueue.main.async {
                    self.auth=nil
                    NSApp.activate(ignoringOtherApps:true)
                    self.window.makeKeyAndOrderFront(nil)
                    guard err==nil,let code=verifiedCode(url,state:state) else {reply(false,nil);return}
                    self.network.dataTask(with:exchangeRequest(code,verifier:verifier)){ data,response,_ in
                        guard let data=data,(response as? HTTPURLResponse)?.statusCode==200,
                            let payload=(try? JSONSerialization.jsonObject(with:data)) as? [String:Any],
                            let credential=payload["access_token"] as? String,!credential.isEmpty else {reply(nil,"Sign-in failed");return}
                        self.access=credential
                        reply(true,nil)
                    }.resume()
                }
            }
            session.presentationContextProvider=self
            auth=session
            if !session.start(){auth=nil;reply(nil,"Browser sign-in unavailable")}
        case "logout":
            access=nil
            reply(true,nil)
        case "explorer":
            guard let access=access else {reply(["status":401],nil);return}
            guard let link=body["url"] as? String, let uri=URLComponents(string:link),
                 uri.scheme=="https",uri.host=="explorer.lichess.org",uri.path=="/lichess",
                 uri.user==nil,uri.password==nil,uri.port==nil,let query=uri.percentEncodedQuery,
                 let endpoint=URL(string:"https://explorer.lichess.org/lichess?"+query) else {reply(nil,"Invalid explorer request");return}
            var req=URLRequest(url:endpoint)
            req.setValue("Bearer "+access,forHTTPHeaderField:"Authorization")
            network.dataTask(with:req){ data,response,_ in
                guard let status=(response as? HTTPURLResponse)?.statusCode else {reply(nil,"Connection failed");return}
                if status==401 || status==403 {if self.access==access {self.access=nil}}
                let text=String(data:data ?? Data(),encoding:.utf8) ?? ""
                reply(["status":status,"body":text],nil)
            }.resume()
        default:reply(nil,"Unknown command")
        }
    }
}
#if AUTH_TEST
let verifier="dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"
precondition(challenge(verifier)=="E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM")
let state=nonce()
let authURL=authorizationURL(state:state,verifier:verifier)
precondition(!authURL.absoluteString.contains(verifier) && authURL.host=="lichess.org")
let valid=URL(string:callbackURI+"?state="+state+"&code=abc123")
precondition(verifiedCode(valid,state:state)=="abc123")
precondition(verifiedCode(valid,state:nonce())==nil)
precondition(verifiedCode(URL(string:callbackURI+"?state="+state+"&error=access_denied"),state:state)==nil)
precondition(verifiedCode(URL(string:callbackURI+"?state="+state+"&code=X&state=x"),state:state)==nil)
let post=exchangeRequest("code+test",verifier:verifier)
precondition(String(data:post.httpBody!,encoding:.utf8)!.contains("code=code%2Btest"))
print("Passed PKCE, authorization URL, callback state, denied sign-in and exchange parameters")
#else
let app=NSApplication.shared
let delegate=Lab()
app.setActivationPolicy(.regular)
app.delegate=delegate
app.run()
#endif
