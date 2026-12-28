import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

extension HomeView {
    /// Top to bottom: the date and his bubble, 都都 in whatever room is left, then the tiles at a fixed height above the talk button.
    var welcome: some View {
        VStack(spacing: 0) {
            VStack(spacing: D.Space.inset) {
                if !assistant.off.isEmpty || store.damaged { warning }
                if assistant.tourStep == nil { dateLine }          // the guide card needs the room
                heroBubble.id("tourList")
            }
            .padding(.bottom, D.Space.edge + D.Space.gap)          // the tail hangs outside the bubble, then a space
            .zIndex(1)
            .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { headHeight = $0 }
            homeGoat
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: D.Space.gap), count: 3), spacing: D.Space.gap) {
                if store.busServerReady && !store.busReady {
                    tile("bus.fill", "Bus", "附近的 bus", "Buses nearby", colors: .bus) { assistant.run("附近巴士站", shown: "附近的 bus") }
                } else if store.busReady {
                    tile("bus.fill", assistant.homeBus?.line ?? "Bus", assistant.homeBus.map { $0.minutes < 1 ? "快到了" : "\($0.minutes) min" } ?? "看一看", "Her stop", colors: .bus, place: assistant.homeBus.map { "往 " + $0.heading }, wide: true) { assistant.run("巴士幾時到", shown: "Bus 什么时候到") }
                } else {
                    tile("bus.fill", "Bus", "附近车站", "Nearby stops", colors: .bus) { assistant.run("附近巴士站", shown: "附近的 bus 站") }
                }
                tile(assistant.homeWeather?.icon ?? "cloud.sun.fill", "天气", assistant.homeWeather?.now ?? "看一看", "Weather", colors: .weather, place: assistant.homeWeather?.place) { assistant.run("今日天氣", shown: "今天的天气") }
                tile("checklist", "To-Do", assistant.taskCount == 0 ? "看一看" : "\(assistant.taskCount) 项", "To-do list", colors: .todo) { assistant.run("睇清單", shown: "看清单") }
            }
            .id("tourTiles")
            .modifier(TourGlow(on: assistant.tourTarget == .tiles))
            .padding(.top, D.Space.inset)
            .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { tilesHeight = $0 }
        }
        .padding(.bottom, welcomeFoot)
    }

    /// The talk row and the page already leave some of the space under the tiles.
    var welcomeFoot: CGFloat { D.Home.talkGap - D.Space.edge - D.Space.inline }

    /// What the bubble, the tiles and the spaces leave of the page, so nothing overlaps and the tiles stay put.
    var goatHeight: CGFloat {
        let left = pageRoom - D.Space.inline * 2 - headHeight - tilesHeight - welcomeFoot
        return min(D.Home.goatMax, max(D.Home.goatMin, left))
    }

    /// "12月16日 星期三 · 农历十一月初八", like the top of a wall calendar. Pressing it opens the lunar calendar.
    @ViewBuilder var dateLine: some View {
        if !assistant.moonToday.isEmpty {
            let today = Calendar.current.dateComponents([.month, .day, .weekday], from: Date())
            let weekday = WeekName.short[((today.weekday ?? 1) - 1) % 7]
            Button { assistant.openMoon() } label: {
                HStack(spacing: D.Space.gap) {
                    Text(verbatim: "\(today.month ?? 1)月\(today.day ?? 1)日 \(weekday) · \(assistant.moonToday)").sized(D.Text.note, .semibold)
                    Image(systemName: "chevron.right").sized(D.Icon.small, .bold).accessibilityHidden(true)
                }
                .lineLimit(1).minimumScaleFactor(0.6)
                .foregroundStyle(Color.ink)
                .frame(maxWidth: .infinity, minHeight: D.Tap.min)
                .contentShape(Rectangle())
            }
            .buttonStyle(SoftPress())
            .accessibilityHint("按一下看农历")
        }
    }

    /// Asleep at night, but awake when a medicine is waiting.
    var dozing: Bool { sleepy && store.waitingDose == nil }

    /// His list of everything he can do. The bubble and 都都 himself both open it.
    func openAbilities() {
        if assistant.tourStep == Tour.listStep { assistant.openListForTour() } else { assistant.run("你識做咩", shown: "都都会做什么？") }          // the guide opens it and moves on
    }

    /// Pressing 都都 opens his list too, so she isn't limited to the bubble's button.
    var homeGoat: some View {
        Button { openAbilities() } label: {
            Group {
                if dozing { SleepingGoat().frame(maxHeight: .infinity, alignment: .top) } else { LivelyGoat(relaxing: relaxing) }          // asleep: top of his box, under the bubble, not centred low
            }
            .modifier(ThumbsUpPicture(when: assistant.thumbsUp))          // back from Shortcuts she lands here
            .frame(maxWidth: .infinity)
            .frame(height: goatHeight)
            .contentShape(Rectangle())
        }
        .buttonStyle(SoftPress())
        .accessibilityLabel("都都，看都都的本领")
        .background {
            Ellipse()
                .fill(RadialGradient(colors: evening ? [Color(hex: 0xECE4FF).opacity(0.9), Color(hex: 0xECE4FF).opacity(0)] : [Color(hex: 0xFBE3A5).opacity(0.5), Color(hex: 0xFBE3A5).opacity(0)], center: .center, startRadius: 10, endRadius: 165))
                .frame(width: 330, height: 300)
                .accessibilityHidden(true)
        }
        .frame(maxWidth: .infinity)
    }

    @ViewBuilder var heroBubble: some View {
        if let dose = store.waitingDose {
            Button { assistant.openDose(dose) } label: {
                talkBubble(red: true) {
                    Label("该吃药了", systemImage: "pills.fill").sized(D.Text.body, .semibold)
                    Text(store.showEnglish ? "Tap to answer" : "按一下回答").sized(D.Text.body, .semibold)
                }
                .foregroundStyle(.white)
            }
            .buttonStyle(.plain)
        } else {
            // Pressing his question answers it: the list of everything he can do.
            Button { openAbilities() } label: {
                talkBubble {
                    // The same greeting muted or not, so nothing changes or moves; the speaker button shows that he is muted.
                    HStack(spacing: D.Space.inline) {
                        // "Baa~ DouDou is here! What can I help with?" A goat says 咩, which is also Cantonese for "what".
                        Text("咩～").sized(D.Text.body, .semibold)          // ink like his other words; red is a short fixed list
                        Text(dozing ? "夜喇，早啲瞓" : "都都喺度！").sized(D.Text.body, .semibold)
                        Image(systemName: "heart.fill").sized(D.Text.body).foregroundStyle(Color.jade)
                    }
                    Text("有咩帮到你？").sized(D.Text.body, .semibold)
                    // Looks like a button, so she knows the bubble can be pressed.
                    HStack(spacing: D.Space.inline) {
                        Text(store.showEnglish ? "See the list" : "看都都的本领").sized(D.Text.body, .semibold)
                        Image(systemName: "chevron.right").sized(D.Text.body, .heavy)
                    }
                    .foregroundStyle(.white)
                    .padding(.horizontal, D.Space.section)
                    .frame(minWidth: 180, minHeight: D.Tap.min)
                    .background(Color.jade, in: RoundedRectangle(cornerRadius: D.Radius.box))          // the look of ButtonFill(.main): the whole bubble is the button
                    .modifier(TourGlow(on: assistant.tourTarget == .list))          // the pointer touches this button, not the bubble's tail
                    .padding(.top, D.Space.line)
                }
                .foregroundStyle(Color.ink)
            }
            .buttonStyle(SoftPress())
            .accessibilityLabel((dozing ? "夜喇，早啲瞓。" : "都都喺度，") + "有咩帮到你？按一下，看都都的本领")
        }
    }

    /// `red` while a medicine waits; otherwise golden.
    func talkBubble<Content: View>(red: Bool = false, @ViewBuilder _ content: () -> Content) -> some View {
        VStack(spacing: D.Space.gap) { content() }
            .lineLimit(1)
            .minimumScaleFactor(0.6)
            .padding(.horizontal, D.Space.edge)
            .padding(.vertical, D.Space.inset)
            .frame(minWidth: 281)
            .background {
                if red {
                    BubbleShape(tail: .bottom).fill(Color.ring).shadow(color: DouDouTheme.talkShadow, radius: 6, y: 4)  // one-off: red welcome bubble depth
                } else {
                    GoldenGlow(shape: BubbleShape(tail: .bottom), day: .parchment)
                }
            }
            .contentShape(Rectangle())
    }

    /// Something stops her reminders from reaching her. Pressing it opens the place to fix it.
    var warning: some View {
        Button {
            if assistant.off.isEmpty { showFamily = true } else if let url = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(url) }
        } label: {
            VStack(spacing: 0) {
                Label(assistant.off.isEmpty ? "请检查药和闹钟" : "提醒关了，请打开", systemImage: "exclamationmark.triangle.fill").sized(D.Text.body, .semibold)
                Text(assistant.off.isEmpty ? "Some saved data was lost" : "Turn on " + assistant.off.joined(separator: ", ")).sized(D.Text.small)
            }
            .foregroundStyle(.white)
            .frame(maxWidth: .infinity)
            .padding(.vertical, D.Space.gap)
            .background(Color.deepRed, in: RoundedRectangle(cornerRadius: D.Radius.box))
        }
        .buttonStyle(.plain)
    }

    /// "1/2": answered out of today's doses.
    var medicineCount: String {
        let today = store.doses(on: Date())
        if store.medicines.isEmpty { return "加提醒" }
        return today.isEmpty ? "今天没有" : "\(today.filter { $0.left.isEmpty }.count)/\(today.count)"
    }

    /// A home tile: the v9 `GlanceableTile`, with the number and unit split out of `value`.
    func tile(_ icon: String, _ name: String, _ value: String, _ meaning: String, colors: GlanceableTileKind, place: String? = nil, wide: Bool = false, action: @escaping () -> Void) -> some View {
        let detail: String = place.flatMap { $0.isEmpty ? nil : $0.components(separatedBy: ",").first } ?? (store.showEnglish ? meaning : " ")
        return GlanceableTile(kind: colors, icon: icon, name: name, value: value, detail: detail, wide: wide) { if assistant.tourStep == nil { action() } }          // while the guide runs, these only get shown
    }
}
