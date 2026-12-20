import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

extension HomeView {
    var welcome: some View {
        VStack(spacing: D.Space.inset) {
            if !assistant.off.isEmpty || store.damaged { warning }
            if assistant.tourStep == nil { dateLine }          // the guide card needs the room
            hero.id("tourList")
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: D.Space.gap), count: 3), spacing: D.Space.gap) {
                if store.busServerReady && !store.busReady {
                    tile("bus.fill", "Bus", "附近的 bus", "Buses nearby", colors: .bus) { assistant.run("附近巴士站", shown: "附近的 bus") }
                } else if store.busReady {
                    tile("bus.fill", assistant.homeBus?.line ?? "Bus", assistant.homeBus.map { $0.minutes < 1 ? "快到了" : "\($0.minutes) min" } ?? "看一看", "Her stop", colors: .bus, place: assistant.homeBus.map { "往 " + $0.heading }, wide: true) { assistant.run("巴士幾時到", shown: "Bus 什么时候到") }
                } else {
                    tile("bus.fill", "Bus", "附近车站", "Nearby stops", colors: .bus) { assistant.run("附近巴士站", shown: "附近的 bus 站") }
                }
                tile(assistant.homeWeather?.icon ?? "cloud.sun.fill", "天气", assistant.homeWeather?.now ?? "看一看", "Weather", colors: .weather, place: assistant.homeWeather?.place) { assistant.run("今日天氣", shown: "今天的天气") }
                tile("checklist", "To-Dos", assistant.taskCount == 0 ? "看一看" : "\(assistant.taskCount) 项", "To-do list", colors: .list) { assistant.run("睇清單", shown: "看清单") }
            }
            .id("tourTiles")
            .modifier(TourGlow(on: assistant.tourTarget == .tiles, arrow: .above))
        }
    }

    /// "12月16日 星期三 · 农历十一月初八", like the top of a wall calendar. Pressing it opens the lunar calendar.
    @ViewBuilder var dateLine: some View {
        if !assistant.moonToday.isEmpty {
            let today = Calendar.current.dateComponents([.month, .day, .weekday], from: Date())
            let weekday = WeekName.short[((today.weekday ?? 1) - 1) % 7]
            Button { assistant.openMoon() } label: {
                HStack(spacing: D.Space.gap) {
                    Text(verbatim: "\(today.month ?? 1)月\(today.day ?? 1)日 \(weekday) · \(assistant.moonToday)").sized(17, .semibold)
                    Image(systemName: "chevron.right").sized(15, .bold).accessibilityHidden(true)
                }
                .lineLimit(1).minimumScaleFactor(0.6)
                .foregroundStyle(Color.ink)
                .frame(maxWidth: .infinity)
                .contentShape(Rectangle().inset(by: -11))          // the line is thin, but the press area is 44 tall
            }
            .buttonStyle(SoftPress())
            .accessibilityHint("按一下看农历")
        }
    }

    /// Asleep at night, but awake when a medicine is waiting.
    var dozing: Bool { sleepy && store.waitingDose == nil }

    /// His question on top, and 都都 under it, as big as this iPhone has room for.
    var hero: some View {
        let taken = heroTaken
        return VStack(spacing: D.Space.inline) {
            heroBubble
                .padding(.bottom, D.Space.edge)          // the tail hangs outside the bubble
                .zIndex(1)
            Group {
                if dozing { SleepingGoat() } else { LivelyGoat() }
            }
                .containerRelativeFrame(.vertical) { room, _ in min(400, max(190, room - taken)) }          // fills the room down to the tiles
                .background {
                    Ellipse()
                        .fill(RadialGradient(colors: evening ? [Color(hex: 0xECE4FF).opacity(0.9), Color(hex: 0xECE4FF).opacity(0)] : [Color(hex: 0xFBE3A5).opacity(0.5), Color(hex: 0xFBE3A5).opacity(0)], center: .center, startRadius: 10, endRadius: 165))
                        .frame(width: 330, height: 300)
                        .accessibilityHidden(true)
                }
        }
        .frame(maxWidth: .infinity)
    }

    /// What the date, the bubble, the tiles and the spaces between them need.
    var heroTaken: CGFloat {
        let warned = !assistant.off.isEmpty || store.damaged
        return 362 + CGFloat(store.textSize) * 31 + (warned ? 76 : 0)
    }

    @ViewBuilder var heroBubble: some View {
        if let dose = store.waitingDose {
            Button { assistant.openDose(dose) } label: {
                talkBubble(red: true) {
                    Label("该吃药了", systemImage: "pills.fill").sized(20, .bold)
                    Text(store.showEnglish ? "Tap to answer" : "按一下回答").sized(20, .semibold)
                }
                .foregroundStyle(.white)
            }
            .buttonStyle(.plain)
        } else {
            // Pressing his question answers it: the list of everything he can do.
            Button {
                if assistant.tourStep == Tour.listStep { assistant.openListForTour() } else { assistant.run("你識做咩", shown: "都都会做什么？") }          // the guide opens it and moves on
            } label: {
                talkBubble {
                    if store.muted {
                        Text("都都静音了，会写给你看").sized(20, .semibold)
                    } else {
                        HStack(spacing: D.Space.inline) {
                            // "Baa~ DouDou is here! What can I help with?" A goat says 咩, which is also Cantonese for "what".
                            Text("咩～").sized(20, .heavy).foregroundStyle(Color.deepRed)
                            Text(dozing ? "夜喇，早啲瞓" : "都都喺度！").sized(20, .semibold)
                            Image(systemName: "heart.fill").sized(17).foregroundStyle(Color.ring)
                        }
                        Text("有咩帮到你？").sized(20, .semibold)
                    }
                    // Looks like a button, so she knows the bubble can be pressed.
                    HStack(spacing: D.Space.inline) {
                        Text(store.showEnglish ? "See the list" : "看都都的本领").sized(20, .bold)
                        Image(systemName: "chevron.right").sized(17, .heavy)
                    }
                    .foregroundStyle(Color.jadeInk)
                    .padding(.horizontal, D.Space.section)
                    .frame(minWidth: 180, minHeight: D.Tap.min)
                    .background(Color.celadon, in: Capsule())
                    .overlay(Capsule().strokeBorder(Color.jade.opacity(0.7), lineWidth: 1.5))
                    .modifier(TourGlow(on: assistant.tourTarget == .list, arrow: .below))          // the pointer touches this button, not the bubble's tail
                    .padding(.top, D.Space.line)
                }
                .foregroundStyle(Color.ink)
            }
            .buttonStyle(SoftPress())
            .accessibilityLabel(store.muted ? "都都静音了。按一下，看都都的本领" : (dozing ? "夜喇，早啲瞓。" : "都都喺度，") + "有咩帮到你？按一下，看都都的本领")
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
                    BubbleShape(tail: .bottom).fill(Color.ring).shadow(color: Color(hex: 0xA8281F).opacity(0.3), radius: 6, y: 4)
                } else {
                    GoldenGlow(shape: BubbleShape(tail: .bottom))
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
                Label(assistant.off.isEmpty ? "请家人检查药和闹钟" : "提醒关了，请家人打开", systemImage: "exclamationmark.triangle.fill").sized(20, .bold)
                Text(assistant.off.isEmpty ? "For family: some saved data was lost" : "For family: turn on " + assistant.off.joined(separator: ", ")).sized(15)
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

    /// Soft porcelain buttons: name on top, the number big, its unit small, a detail underneath.
    func tile(_ icon: String, _ name: String, _ value: String, _ meaning: String, colors: TileColors, place: String? = nil, wide: Bool = false, action: @escaping () -> Void) -> some View {
        let number = String(value.prefix { $0.isNumber || $0 == "-" })
        let unit = String(value.dropFirst(number.count)).trimmingCharacters(in: .whitespaces)
        let detail: String = place.flatMap { $0.isEmpty ? nil : $0.components(separatedBy: ",").first } ?? (store.showEnglish ? meaning : " ")
        return Button(action: { if assistant.tourStep == nil { action() } }) {          // while the guide runs, these only get shown
            VStack(spacing: D.Space.line) {
                HStack(spacing: D.Space.gap) {
                    tileIcon(icon, colors)
                        .frame(width: 31, height: 31)
                        .background(Color.white, in: Circle())
                        .shadow(color: .black.opacity(0.10), radius: 2, y: 1)
                    Text(name).sized(17, .bold).lineLimit(1).minimumScaleFactor(0.7).foregroundStyle(colors.name)
                }
                Spacer(minLength: 2)
                if number.isEmpty {
                    Text(value).sized(20, .heavy).multilineTextAlignment(.center).lineLimit(2).minimumScaleFactor(0.7)
                } else {
                    HStack(alignment: .firstTextBaseline, spacing: D.Space.inline) {
                        Text(number).sized(34, .heavy)
                        Text(unit).sized(20, .bold)
                    }
                    .lineLimit(1)
                    .minimumScaleFactor(0.55)
                }
                Text(detail).sized(15, .semibold).multilineTextAlignment(.center).lineLimit(wide ? 2 : 1).minimumScaleFactor(0.7).foregroundStyle(colors.detail)
            }
            .foregroundStyle(colors.value)
            .padding(.horizontal, D.Space.gap)
            .padding(.top, D.Space.edge)
            .padding(.bottom, D.Space.inset)
            .frame(maxWidth: .infinity, minHeight: 132)
            .background { porcelain(colors) }
            .contentShape(RoundedRectangle(cornerRadius: D.Radius.tile))
        }
        .buttonStyle(.plain)
    }

    /// Pale at the top, a little color at the bottom, with faint hills or clouds from DouDou's world.
    func porcelain(_ colors: TileColors) -> some View {
        RoundedRectangle(cornerRadius: D.Radius.tile)
            .fill(LinearGradient(colors: [colors.top, colors.bottom], startPoint: .top, endPoint: .bottom))
            .overlay(alignment: .bottom) { scenery(colors).frame(height: 46) }
            .clipShape(RoundedRectangle(cornerRadius: D.Radius.tile))
            .overlay(RoundedRectangle(cornerRadius: D.Radius.tile - 2).stroke(Color.white.opacity(0.8), lineWidth: 2).padding(D.Space.line))
            .overlay(RoundedRectangle(cornerRadius: D.Radius.tile).strokeBorder(colors.edge, lineWidth: 1))
            .background(RoundedRectangle(cornerRadius: D.Radius.tile).fill(colors.bottom).shadow(color: colors.shadow.opacity(0.22), radius: 6, y: 5))
    }

    @ViewBuilder func scenery(_ colors: TileColors) -> some View {
        if colors.clouds {
            SoftClouds().fill(Color.white.opacity(0.7))
        } else {
            ZStack {
                Hills(heights: [0.45, 0.95, 0.60, 0.80, 0.55]).fill(colors.edge.opacity(0.32))
                Hills(heights: [0.20, 0.50, 0.35, 0.22, 0.45]).fill(colors.edge.opacity(0.38))
            }
        }
    }

    /// The weather has two colors: a blue cloud with a golden sun, or blue rain.
    @ViewBuilder func tileIcon(_ icon: String, _ colors: TileColors) -> some View {
        let blue = Color(hex: 0x6C92B0), gold = Color(hex: 0xE39A14), rain = Color(hex: 0x2B6CB0)
        if icon.hasPrefix("cloud") {
            Image(systemName: icon).symbolRenderingMode(.palette).foregroundStyle(blue, icon.contains("sun") ? gold : rain).sized(17)
        } else {
            Image(systemName: icon).foregroundStyle(icon.hasPrefix("sun") ? gold : colors.name).sized(17)
        }
    }
}
