import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

/// A web page in the middle of the app. His name, Back and the red button stay where they always are.
struct WebScreen: View {
    @ObservedObject var page: WebPage
    let english: Bool
    @EnvironmentObject private var store: Store
    @EnvironmentObject private var assistant: Assistant

    var body: some View {
        VStack(spacing: D.Space.gap) {
            webFrame
            if !page.failed {
                HStack(spacing: D.Space.inset) {
                    if !page.bus { keep }
                    openOutside
                }
            }
        }
        .padding(.top, D.Space.gap)
    }

    /// Keeps this page with her recipes.
    private var keep: some View {
        let kept = store.recipes.contains { $0.url == page.current.absoluteString }
        return Button { assistant.toggleRecipe(page) } label: {
            HStack(spacing: D.Space.gap) {
                Image(systemName: kept ? "bookmark.fill" : "bookmark").sized(D.Icon.regular, .semibold).foregroundStyle(Color.jade)
                VStack(spacing: 0) {
                    Text(kept ? "已收藏" : "收藏").sized(D.Text.note, .semibold)
                    if english { Text(kept ? "Saved" : "Save").sized(D.Text.small).opacity(0.8) }
                }
            }
            .foregroundStyle(Color.ink)
            .frame(maxWidth: .infinity, minHeight: D.Tap.button)
            .background { ButtonPaper(rank: .normal) }
            .contentShape(RoundedRectangle(cornerRadius: D.Radius.box))
        }
        .buttonStyle(SoftPress())
    }

    /// The same page in Google itself, for more room.
    private var openOutside: some View {
        Button { UIApplication.shared.open(page.current) } label: {
            HStack(spacing: D.Space.gap) {
                if page.google { Image("GoogleG").resizable().scaledToFit().frame(width: 24, height: 24).accessibilityHidden(true) } else { Image(systemName: "arrow.up.right.square").sized(D.Icon.regular, .semibold) }
                VStack(spacing: 0) {
                    Text(page.google ? "打开 Google" : page.youtube ? "打开 YouTube" : "用浏览器看").sized(D.Text.note, .semibold).lineLimit(1).minimumScaleFactor(0.8)
                    if english { Text(page.google ? "Open in Google" : page.youtube ? "Open the YouTube app" : "Open in the browser").sized(D.Text.small).lineLimit(1).minimumScaleFactor(0.75).opacity(0.8) }
                }
            }
            .foregroundStyle(Color.ink)
            .frame(maxWidth: .infinity, minHeight: D.Tap.button)
            .background { ButtonPaper(rank: .wayOut) }
            .contentShape(RoundedRectangle(cornerRadius: D.Radius.box))
        }
        .buttonStyle(SoftPress())
    }

    private var webFrame: some View {
        ZStack {
            WebFrame(view: page.view).opacity(page.failed ? 0 : 1)
            if page.loading {
                VStack(spacing: D.Space.inset) {
                    Text("正在打开…").sized(D.Text.body, .semibold)
                    WaitingDots()
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .background { Rectangle().fill(Color.white) }
            }
            if page.failed {
                VStack(spacing: D.Space.edge) {
                    Text("现在打不开。请看看有没有上网，再试一次。").sized(D.Text.body, .semibold).multilineTextAlignment(.center)
                    Button { page.tryAgain() } label: {
                        Text("再试一次").sized(D.Text.body, .semibold).foregroundStyle(.white).frame(minWidth: 180, minHeight: D.Tap.button).background(Color.jade, in: RoundedRectangle(cornerRadius: D.Radius.box))
                    }
                    .buttonStyle(.plain)
                }
                .padding(D.Space.section)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color.white)
        .clipShape(RoundedRectangle(cornerRadius: D.Radius.box))
        .shadow(color: DouDouTheme.cardShadow, radius: 2.5, x: 0, y: 1)          // soft shadow, no outline (v9)
        .padding(.horizontal, -10)          // a little wider than the other cards: web pages need the room
    }
}

struct WebFrame: UIViewRepresentable {
    let view: WKWebView
    func makeUIView(context: Context) -> WKWebView { view }
    func updateUIView(_ view: WKWebView, context: Context) {}
}
