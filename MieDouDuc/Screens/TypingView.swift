import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

/// Writing to him instead of talking: a bar at the bottom of the same screen, in place of the red button.
struct TypingView: View {
    @EnvironmentObject private var assistant: Assistant
    @EnvironmentObject private var store: Store
    @State private var words = ""
    @FocusState private var writing: Bool

    private var foreign: Bool { assistant.typingEnglish }
    private var ready: Bool { !words.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }

    var body: some View {
        HStack(spacing: D.Space.gap) {
            TextField(foreign ? "Type here" : "写给都都看", text: $words)
                .sized(D.Text.body)
                .focused($writing)
                .textContentType(.none)
                .accessibilityIdentifier("typeField")          // no AutoFill chip over the bar
                .submitLabel(.send)
                .onSubmit { send() }
                .padding(.horizontal, D.Space.edge)
                .frame(minHeight: D.Tap.min)
                .background(Color.white, in: RoundedRectangle(cornerRadius: D.Radius.box))
                .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(Color.jade, lineWidth: writing ? 2 : 1))          // a field: jade 1 pt, 2 pt while typing
            if ready {          // the send arrow comes only once there are words, so it never looks broken
            Button { send() } label: {
                Image(systemName: "arrow.up").sized(D.Text.body, .bold)
                    .foregroundStyle(.white)
                    .frame(width: D.Tap.button, height: D.Tap.button)
                    .background { SolidBackground(shape: Circle()) }
                    .contentShape(Circle())
            }
            .accessibilityLabel(foreign ? "Send" : "告诉都都")
            .accessibilityIdentifier("send")
            }
            Button { assistant.talkInstead() } label: {
                Image(systemName: "mic.fill").sized(D.Text.body)
                    .foregroundStyle(Color.jade)
                    .frame(width: D.Tap.button, height: D.Tap.button)
                    .background(Color.white, in: Circle())
                    .overlay(Circle().strokeBorder(Color.jade, lineWidth: 1))
                    .contentShape(Circle())
            }
            .accessibilityLabel(foreign ? "Speak instead" : "改用说话")
            .accessibilityIdentifier("talkInstead")
        }
        .buttonStyle(.plain)
        .padding(.vertical, D.Space.gap)
        .onAppear { writing = true }
    }

    private func send() {
        writing = false
        assistant.sendTyped(words)
    }
}
