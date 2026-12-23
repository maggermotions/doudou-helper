import SwiftUI
import Translation
import UIKit
import UserNotifications
import WebKit

/// A web page shown inside the app, so she never ends up in another one.
@MainActor
final class WebPage: NSObject, ObservableObject, WKNavigationDelegate, WKUIDelegate {
    @Published private(set) var loading = true
    @Published private(set) var visited = 0              // a new page: the buttons under it look again
    @Published private(set) var failed = false
    let view: WKWebView
    private let address: URL
    private var watching: NSKeyValueObservation?

    /// The page fits the box at its own size, like in Safari. She can spread two fingers to make it bigger.
    init(_ address: URL) {
        self.address = address
        let setup = WKWebViewConfiguration()
        setup.allowsInlineMediaPlayback = true
        setup.ignoresViewportScaleLimits = true          // two fingers always zoom, even on pages that turn it off
        view = WKWebView(frame: .zero, configuration: setup)
        super.init()
        view.navigationDelegate = self
        view.uiDelegate = self
        view.allowsBackForwardNavigationGestures = true
        // YouTube changes its address without loading a new page.
        watching = view.observe(\.url) { [weak self] _, _ in Task { @MainActor in self?.visited += 1 } }
        view.load(URLRequest(url: address, timeoutInterval: 20))
    }

    /// The page she is looking at, for the button that opens it in Google itself.
    var current: URL { view.url ?? address }
    var bus: Bool { (current.host ?? "").contains("mta.info") }
    var youtube: Bool { (current.host ?? "").contains("youtube.") }
    var google: Bool { (current.host ?? "").contains("google.") }

    /// The page's own name, without the website's.
    var title: String {
        let whole = view.title ?? ""
        let name = (whole.components(separatedBy: " - Google").first ?? whole).replacingOccurrences(of: " - YouTube", with: "")
        return name.isEmpty ? (current.host ?? "食谱") : name
    }

    /// Stops a video that is playing.
    func quiet() { view.pauseAllMediaPlayback(completionHandler: nil) }

    /// Google, YouTube videos and the MTA open here. Maps and the rest have their own apps.
    static func belongsHere(_ url: URL) -> Bool {
        let host = url.host ?? ""
        if Store.shared.recipes.contains(where: { $0.url == url.absoluteString }) { return true }      // a recipe page she kept
        if host.hasSuffix("youtube.com") && ["/results", "/watch"].contains(url.path) || host.hasPrefix("m.youtube.") { return true }
        return (host.hasSuffix("google.com") && url.path.hasPrefix("/search")) || host.hasSuffix("bustime.mta.info")
    }

    func tryAgain() {
        failed = false
        loading = true
        view.load(URLRequest(url: address, timeoutInterval: 20))
    }

    func webView(_ webView: WKWebView, didCommit navigation: WKNavigation!) {
        loading = false
        visited += 1
    }
    func webView(_ webView: WKWebView, didStartProvisionalNavigation navigation: WKNavigation!) { failed = false }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        guard (error as NSError).code != NSURLErrorCancelled, (error as NSError).domain == NSURLErrorDomain else { return }
        loading = false
        failed = true
    }

    /// Links that belong to another app, such as a phone number, go to the iPhone, which asks first.
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction) async -> WKNavigationActionPolicy {
        guard let url = action.request.url, let scheme = url.scheme?.lowercased(), !["http", "https", "about", "data", "blob"].contains(scheme) else { return .allow }
        if action.navigationType == .linkActivated && ["tel", "mailto", "maps"].contains(scheme) { _ = await UIApplication.shared.open(url) }
        return .cancel
    }

    /// Links meant for a new window open in this one.
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if action.targetFrame == nil { webView.load(action.request) }
        return nil
    }
}
