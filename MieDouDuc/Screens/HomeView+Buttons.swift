import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

extension HomeView {
    /// What she can press now. While he listens or thinks about something new, nothing.
    var choices: [ReplyButton] {
        if assistant.typing || editing || browsing { return [] }
        if !chatting && (assistant.phase == .listening || (assistant.phase == .thinking && !assistant.replied)) { return [] }
        return assistant.buttons
    }

    /// 5 / 10 / 20 / 30 分钟: shown as chips inside the timer card, not as answer buttons.
    var timerPresets: [ReplyButton] {
        guard assistant.timerOpen, choices.count > 1, choices.allSatisfy({ $0.label.range(of: "^\\d+ ?(分鐘|分钟|小時|小时|秒)$", options: .regularExpression) != nil }) else { return [] }
        return choices
    }

    /// Right under his words, away from the red button. Two by two only when every name fits at full size.
    var answerButtons: some View {
        let quick = !timerPresets.isEmpty
        let faces = quick ? [] : choices.filter { $0.row }          // the last people she called, side by side
        let rows = quick ? [] : buttonRows(choices.filter { !$0.row })     // timer presets live inside the timer card, so no row here
        let alone = choices.count == 1 && choices[0].label.contains("Google") && assistant.say.count <= 40
        return VStack(spacing: D.Space.gap) {
            if !faces.isEmpty { recentRow(faces) }
            ForEach(rows) { row in
                HStack(spacing: D.Space.gap) {
                    ForEach(row.buttons) { button in if button.soft { softButton(button, ButtonFace(button.label.simplified)) } else { answerButton(button, stacked: row.buttons.count == 1 && choices.count > 1, small: (assistant.wifiStep != nil && button.text == "下一步")) } }
                }
            }
        }
        .padding(.leading, alone ? 120 : 0)          // level with his bubble
        .padding(.bottom, rows.isEmpty && faces.isEmpty ? 0 : D.Space.inline)
    }

    /// Up to 3 people side by side: a face or an initial, and the name. No numbers.
    func recentRow(_ people: [ReplyButton]) -> some View {
        HStack(spacing: D.Space.gap) {
            ForEach(people) { person in
                Button { assistant.run(person.text, shown: person.label) } label: {
                    VStack(spacing: 8) {
                        buttonIcon(person, ButtonFace(person.label), person.label)
                        Text(person.label.simplified).sized(D.Text.body, .semibold).foregroundStyle(Color.ink).lineLimit(1).minimumScaleFactor(0.7)
                    }
                    .padding(.horizontal, 4)
                    .padding(.vertical, D.Space.gap)
                    .frame(maxWidth: .infinity, minHeight: D.Tap.button)
                    .background(Color.white, in: RoundedRectangle(cornerRadius: D.Radius.box))
                    .shadow(color: DouDouTheme.cardShadow, radius: 2.5, x: 0, y: 1)
                    .contentShape(RoundedRectangle(cornerRadius: D.Radius.box))
                }
                .buttonStyle(SoftPress())
                .accessibilityLabel(person.label)
            }
        }
    }

    struct ButtonRow: Identifiable {
        let id: UUID
        let buttons: [ReplyButton]
    }

    func buttonRows(_ all: [ReplyButton]) -> [ButtonRow] {
        let single = all.map { ButtonRow(id: $0.id, buttons: [$0]) }
        guard all.count > 1, !all.contains(where: { !$0.card.isEmpty }) else { return single }
        let font = UIFont.systemFont(ofSize: TextSizes.points(D.Text.body, store.textSize), weight: .semibold)
        let room = (buttonWidth - 12) / 2
        for button in all {
            let face = ButtonFace(button.label.simplified)
            let words = (face.words as NSString).size(withAttributes: [.font: font]).width
            let icon: CGFloat = face.icon.isEmpty && !face.google ? 0 : iconSize + 10
            if words + icon + 28 > room { return single }
        }
        return stride(from: 0, to: all.count, by: 2).map { start in
            ButtonRow(id: all[start].id, buttons: Array(all[start..<min(start + 2, all.count)]))
        }
    }

    /// The one icon disc (32 pt), grown by her text-size setting like the words beside it.
    var iconSize: CGFloat { TextSizes.points(D.Icon.disc, store.textSize) }

    /// White with a soft shadow and jade words: the quiet "see others" button under the people.
    func softButton(_ button: ReplyButton, _ face: ButtonFace) -> some View {
        Button { assistant.run(button.text, shown: face.words) } label: {
            HStack(spacing: D.Space.gap) {
                if !face.icon.isEmpty { Image(systemName: face.icon).sized(D.Text.body, .bold) }
                Text(face.words).sized(D.Text.body, .semibold).lineLimit(1).minimumScaleFactor(0.8)
            }
            .foregroundStyle(DouDouTheme.jade)
            .frame(maxWidth: .infinity, minHeight: D.Tap.button)
            .background(Color.white, in: RoundedRectangle(cornerRadius: D.Radius.box))
            .shadow(color: DouDouTheme.cardShadow, radius: 2.5, x: 0, y: 1)
            .contentShape(RoundedRectangle(cornerRadius: D.Radius.box))
        }
        .buttonStyle(SoftPress())
    }

    func answerButton(_ button: ReplyButton, stacked: Bool, small: Bool = false) -> some View {
        let face = ButtonFace(button.label.simplified)
        let name = button.card == "person" ? button.label : face.words
        let left = stacked && face.rank != .emergency
        let tall: CGFloat = face.rank == .emergency && !small ? D.Tap.emergency : D.Tap.button          // every button is 44 pt; 911 and the call button 72
        return Button { assistant.run(button.text, shown: name) } label: {
            HStack(spacing: left ? D.Space.inset : D.Space.gap) {
                buttonIcon(button, face, name)
                VStack(alignment: left ? .leading : .center, spacing: 0) {
                    Text(name).sized(face.rank == .emergency && !small ? D.Text.talk : D.Text.body, .semibold)
                        .lineLimit(left && button.card.isEmpty ? 2 : 1)
                        .minimumScaleFactor(0.8)
                        .multilineTextAlignment(left ? .leading : .center)
                    if !button.note.isEmpty { Text(button.note).sized(D.Text.body).lineLimit(1).minimumScaleFactor(0.8).opacity(0.8) }
                    if store.showEnglish && !button.english.isEmpty { Text(button.english).sized(D.Text.small).lineLimit(1).minimumScaleFactor(0.75).opacity(0.8) }
                }
            }
            .foregroundStyle(face.filled ? Color.white : Color.jadeInk)          // soft and plain buttons: jade-ink words
            .padding(.horizontal, small ? D.Space.inline : left ? D.Space.edge : D.Space.gap)
            .padding(.vertical, button.card.isEmpty ? D.Space.gap : D.Space.inline)
            .frame(maxWidth: .infinity, minHeight: tall, alignment: left ? .leading : .center)
            .background { ButtonPaper(rank: face.rank) }
            .contentShape(RoundedRectangle(cornerRadius: D.Radius.box))
        }
        .buttonStyle(SoftPress())
        .modifier(TourGlow(on: button.text == "開wifi設定" && assistant.wifiStep != nil, arrow: .above))          // the guide's arrow points at Open Settings on the last Wi-Fi step
    }

    @ViewBuilder func buttonIcon(_ button: ReplyButton, _ face: ButtonFace, _ name: String) -> some View {
        if button.card == "person" {
            if let data = assistant.actions.faces[button.label], let picture = UIImage(data: data) {
                Image(uiImage: picture).resizable().scaledToFill().frame(width: iconSize, height: iconSize).clipShape(Circle()).accessibilityHidden(true)
            } else {
                Text(String(name.prefix(1))).sized(D.Text.note, .semibold).foregroundStyle(DouDouTheme.jade)
                    .frame(width: iconSize, height: iconSize).background(Color.white, in: Circle()).accessibilityHidden(true)
            }
        } else if button.card == "place" {
            Image(systemName: "mappin.and.ellipse").sized(D.Text.body, .bold).foregroundStyle(DouDouTheme.jade)
                .frame(width: iconSize, height: iconSize).background(Color.white, in: Circle())
        } else if face.google {
            Image("GoogleG").resizable().scaledToFit().frame(width: iconSize * 0.66, height: iconSize * 0.66)          // the logo inside the disc
                .frame(width: iconSize, height: iconSize)
                .background(Color.white, in: Circle())
                .accessibilityHidden(true)
        } else if !face.icon.isEmpty {
            let size = face.rank == .emergency ? D.Tap.min : iconSize          // the 72 pt call button carries a bigger disc
            Image(systemName: face.icon).font(.system(size: size * 0.53, weight: .bold)).foregroundStyle(face.mark)          // the mark is half the disc, so it grows with it
                .frame(width: size, height: size).background(face.circle, in: Circle())
        }
    }
}
