import SwiftUI
import UIKit

/// One thing he can do. Pressing it starts it safely: anything that would be saved asks her first what to save.
struct Ability: Identifiable {
    let icon: String
    let name: String
    let example: String      // what she could say
    let english: String
    let start: String        // what pressing the row does, in the words the rules know
    var kinds: [String] = [] // which of his replies count as using it, for 常用 (see Brain.kind)
    var id: String { name }
}

struct AbilityGroup: Identifiable {
    let name: String         // the tab: two characters
    let english: String
    let icon: String
    let items: [Ability]
    var id: String { name }

    /// Add a new feature here too, so she can find it.
    static let all = [
        AbilityGroup(name: "查一查", english: "Look it up", icon: "magnifyingglass", items: [
            Ability(icon: "questionmark.circle.fill", name: "咕咕教你", example: "怎么用吸尘器？", english: "Goo Goo shows you how (family how-tos)", start: "有咩教學"),
            Ability(icon: "calendar", name: "咕咕通胜（农历）", example: "哪天搬家好？", english: "Goo Goo's almanac: lunar calendar, good days", start: "開農曆", kinds: ["moon"]),
            Ability(icon: "plus.forwardslash.minus", name: "计算器、换钱", example: "一百美金换多少人民币？", english: "Calculator and currency exchange", start: "計數換錢", kinds: ["calculator", "money"]),
            Ability(icon: "camera.fill", name: "拍照看字", example: "帮我看看这个餐牌", english: "Read a menu or label", start: "影相", kinds: ["camera"]),
            Ability(icon: "bubble.left.and.bubble.right.fill", name: "帮我说英文", example: "英文怎么说：我想要热水", english: "Say it in English", start: "幫我講英文", kinds: ["say", "hear"]),
            Ability(icon: "figure.walk", name: "走了多少步", example: "我今天走了多少步？", english: "Steps, from the Health app", start: "我今日行咗幾多步", kinds: ["steps"]),
            Ability(icon: "plus.magnifyingglass", name: "放大镜", example: "字太小，看不清", english: "Magnifier", start: "放大鏡", kinds: ["magnifier"]),
            Ability(icon: "qrcode.viewfinder", name: "扫 QR code", example: "扫这个 QR code", english: "Scan a QR code", start: "掃QR code", kinds: ["qr"]),
            Ability(icon: "magnifyingglass", name: "Google", example: "上网找流感针", english: "Search the web", start: "上網搵", kinds: ["open:google"])
        ]),
        AbilityGroup(name: "去哪里", english: "Where to", icon: "map.fill", items: [
            Ability(icon: "map.fill", name: "带路、回家、Uber", example: "坐地铁去唐人街", english: "Directions, going home, Uber, subway changes", start: "我想去", kinds: ["open:maps", "subway", "goAhead"]),
            Ability(icon: "fork.knife", name: "附近的店", example: "附近有什么餐厅？", english: "Places nearby", start: "附近餐廳", kinds: ["places"]),
            Ability(icon: "bus.fill", name: "Bus 几时到", example: "Q58 什么时候到？", english: "Bus times", start: "附近巴士站", kinds: ["bus"]),
            Ability(icon: "location.fill", name: "告诉家人我在哪", example: "告诉女儿我在哪里", english: "Send family where I am", start: "發我位置"),
            Ability(icon: "sun.max.fill", name: "天气", example: "明天冷不冷？香港几度？", english: "Weather, here and in other cities", start: "今日天氣", kinds: ["weather", "city"]),
            Ability(icon: "globe.asia.australia.fill", name: "外地几点", example: "广州现在几点？", english: "Time elsewhere", start: "外地幾點", kinds: ["time"]),
            Ability(icon: "wifi", name: "连 Wi-Fi", example: "连 Wi-Fi", english: "Join Wi-Fi", start: "連wifi", kinds: ["wifi"]),
            Ability(icon: "airplane", name: "机票", example: "三月去广州的机票", english: "Plane tickets", start: "搵機票", kinds: ["open:flights"]),
            Ability(icon: "flashlight.on.fill", name: "手电筒", example: "开手电筒", english: "Flashlight", start: "開電筒", kinds: ["torch"])
        ]),
        AbilityGroup(name: "提醒", english: "Reminders", icon: "alarm.fill", items: [
            Ability(icon: "timer", name: "计时", example: "计时二十分钟", english: "Timer", start: "計時", kinds: ["timerPicker", "pauseTimers", "resumeTimers"]),
            Ability(icon: "checklist", name: "记事、提醒", example: "明天三点提醒我看医生", english: "To-dos and reminders", start: "我嘅記事提醒", kinds: ["list", "addTask", "scheduleTask", "finishTask", "deleteTask", "deleteTasks"]),
            Ability(icon: "alarm.fill", name: "闹钟", example: "明早七点叫我起床", english: "Alarms", start: "較鬧鐘", kinds: ["setAlarms", "alarmPicker", "cancelAlarms", "skipAlarms"]),
            Ability(icon: "pills.fill", name: "吃药提醒", example: "我吃了药没有？", english: "Medicine reminders", start: "我嘅藥", kinds: ["med"]),
            Ability(icon: "bookmark.fill", name: "我的收藏", example: "收藏这个", english: "Saved pages", start: "我嘅收藏")
        ]),
        AbilityGroup(name: "消遣", english: "Pastimes", icon: "heart.fill", items: [
            Ability(icon: "play.rectangle.fill", name: "YouTube", example: "我想看粤剧", english: "Videos", start: "YouTube 睇咩", kinds: ["open:youtube"]),
            Ability(icon: "frying.pan.fill", name: "食谱、买菜单", example: "番茄炒蛋怎么做？", english: "Recipes and shopping", start: "煮咩餸好", kinds: ["recipes", "shopping", "saveShopping"]),
            Ability(icon: "phone.fill", name: "打电话、视频", example: "打电话给我女儿", english: "Calls and FaceTime", start: "打電話", kinds: ["open:call", "pickContact"]),
            Ability(icon: "message.fill", name: "发信息给家人", example: "跟女儿说我到了", english: "Text the family", start: "發短訊", kinds: ["message", "open:sms"]),
            Ability(icon: "photo.on.rectangle", name: "看照片", example: "给我看照片", english: "Look at photos", start: "睇相", kinds: ["photos"])
        ])
    ]

    static var everything: [Ability] { all.flatMap(\.items) }
    /// 常用 before she has used much: the everyday ones.
    static let starters = ["天气", "Bus 几时到", "打电话、视频", "闹钟", "带路、回家、Uber", "看照片"]
}

/// How much she uses one feature. Recent uses count more: each use loses half its weight every two weeks.
struct FeatureUse: Codable {
    var score: Double = 0
    var last = Date()
    func now(_ date: Date = Date()) -> Double { score * pow(0.5, date.timeIntervalSince(last) / (14 * 86400)) }
}

extension Store {
    /// He just did something for her: count it for 常用. Only the feature's name is kept, never her words.
    func noteUse(_ kind: String) {
        guard !kind.isEmpty, let item = AbilityGroup.everything.first(where: { $0.kinds.contains(kind) }) else { return }
        var use = uses[item.name] ?? FeatureUse()
        use.score = use.now() + 1
        use.last = Date()
        uses[item.name] = use
    }

    /// 常用: her six most used, worked out at most once a day so nothing moves around while she learns where things are.
    var usualFeatures: [Ability] {
        let all = AbilityGroup.everything
        if !Calendar.current.isDateInToday(usualDay) || usual.isEmpty {
            let ranked = uses.filter { $0.value.now() > 0.3 }.sorted { $0.value.now() > $1.value.now() }.map(\.key)
            usual = Array((ranked + AbilityGroup.starters.filter { !ranked.contains($0) }).prefix(6))
            usualDay = Date()
        }
        return usual.compactMap { name in all.first { $0.name == name } }
    }

    func forgetUses() { uses = [:]; usual = []; usualDay = .distantPast }
}

/// "都都会做什么？": the last things he did for her, then all he can do with an example under each.
struct AbilitiesCard: View {
    let done: [Done]
    let english: Bool
    let again: (Done) -> Void
    var settings: (() -> Void)? = nil      // Family settings, for her daughter: small, at the very end
    let start: (Ability) -> Void
    var usual: [Ability] = []              // 常用, from Store.usualFeatures
    @State private var showLately = false      // "recent" is its own page
    @State private var tab = 0                 // 0 常用, then the groups; always starts on 常用
    @State private var forward = true          // which way the page slides in

    var body: some View {
        VStack(alignment: .leading, spacing: D.Space.edge) {
            if showLately { lately } else { everything }
        }
    }

    private var tabs: [(name: String, english: String, icon: String, items: [Ability])] {
        [("常用", "Most used", "star.fill", usual)] + AbilityGroup.all.map { ($0.name, $0.english, $0.icon, $0.items) }
    }

    private var everything: some View {
        let pages = tabs
        return VStack(alignment: .leading, spacing: D.Space.gap) {
            if !done.isEmpty { latelyLink }
            let page = pages[min(tab, pages.count - 1)]
            VStack(alignment: .leading, spacing: D.Space.gap) {
                // Folder tabs: each tab is rounded on top, and the chosen one is the same pale green as the list under it.
                // One outline runs around the tab and the list; the chosen tab is open to the list.
                VStack(spacing: 0) {
                    tabBar(pages)
                    card(page.items, bare: true) { row($0) }
                        .id(tab)
                        // The list slides in from the side she swiped toward, like turning a page; the tabs stay put.
                        .transition(.asymmetric(insertion: .move(edge: forward ? .trailing : .leading).combined(with: .opacity),
                                                removal: .move(edge: forward ? .leading : .trailing).combined(with: .opacity)))
                        .background(Color.white)
                        .clipShape(listShape(count: pages.count))
                        .overlay(listShape(count: pages.count).strokeBorder(Color.jadeEdge, lineWidth: 1.5))
                        // The seam under the chosen tab: hides the list's top line so tab and list are one shape.
                        .overlay(alignment: .topLeading) { seam(count: pages.count) }
                }
                if tab == 0 {
                    Text("找不到？直接问都都").sized(15).foregroundStyle(D.quietInk).frame(maxWidth: .infinity)
                }
                if tab < pages.count - 1 {
                    Button { go(tab + 1) } label: {
                        HStack(spacing: D.Space.inline) {
                            Text("下一组：" + pages[tab + 1].name).sized(17, .semibold)
                            Image(systemName: "arrow.right").sized(15, .semibold)
                        }
                        .foregroundStyle(Color.jade)
                        .frame(maxWidth: .infinity, minHeight: D.Tap.min)
                        .contentShape(Rectangle())
                    }
                    .buttonStyle(SoftPress())
                    .padding(.top, D.Space.inline)
                }
            }
            if let settings {
                Button(action: settings) {
                    HStack(spacing: D.Space.inline) {
                        Image(systemName: "gearshape")
                        Text("Settings")
                    }
                    .sized(15)
                    .foregroundStyle(D.quietInk)
                    .frame(maxWidth: .infinity, minHeight: D.Tap.min)
                    .contentShape(Rectangle())
                }
                .buttonStyle(SoftPress())
                .accessibilityLabel("Family settings")
            }
        }
        .clipped()
        .contentShape(Rectangle())          // the whole page answers to a swipe, even the gaps between rows
        // Swiping sideways turns the page, wherever on the list she swipes (rows are buttons, so a plain drag gesture misses them).
        .background(SideSwipe { left in go(tab + (left ? 1 : -1)) })
    }

    private func go(_ next: Int) {
        guard next >= 0, next < tabs.count, next != tab else { return }
        UISelectionFeedbackGenerator().selectionChanged()
        forward = next > tab
        withAnimation(.easeInOut(duration: 0.3)) { tab = next }
    }

    /// The top of the list card: five tabs side by side. The one she is on is white like the list under it; the others are soft green, with a line under them.
    /// The list's corners: round, except where the chosen tab sits on the very edge.
    private func listShape(count: Int) -> UnevenRoundedRectangle {
        UnevenRoundedRectangle(topLeadingRadius: tab == 0 ? 0 : D.Radius.box, bottomLeadingRadius: D.Radius.box,
                               bottomTrailingRadius: D.Radius.box, topTrailingRadius: tab == count - 1 ? 0 : D.Radius.box)
    }

    private func seam(count: Int) -> some View {
        GeometryReader { geo in
            let w = (geo.size.width - D.Space.inline * CGFloat(count - 1)) / CGFloat(count)
            Rectangle().fill(Color.white)
                .frame(width: w - 3, height: 3)
                .offset(x: CGFloat(tab) * (w + D.Space.inline) + 1.5, y: -1.5)
        }
        .allowsHitTesting(false)
    }

    private func tabBar(_ pages: [(name: String, english: String, icon: String, items: [Ability])]) -> some View {
        HStack(spacing: D.Space.inline) {
            ForEach(Array(pages.enumerated()), id: \.offset) { i, page in
                let on = i == tab
                let shape = UnevenRoundedRectangle(topLeadingRadius: D.Radius.box, bottomLeadingRadius: 0, bottomTrailingRadius: 0, topTrailingRadius: D.Radius.box)
                Button { go(i) } label: {
                    VStack(spacing: D.Space.line) {
                        Image(systemName: page.icon).sized(17, .semibold)
                        Text(page.name).sized(17, .bold).lineLimit(1).minimumScaleFactor(0.8)
                    }
                    .foregroundStyle(on ? Color.jade : Color.jadeInk)
                    .frame(maxWidth: .infinity, minHeight: D.Tap.button)
                    .background(on ? Color.white : Color(hex: 0xCBE4D7), in: shape)
                    .overlay(TabEdge(radius: D.Radius.box).stroke(Color.jadeEdge, lineWidth: 1.5))          // no line along the bottom: the list's top line is it, and the chosen tab opens into the list
                    .contentShape(Rectangle())
                }
                .buttonStyle(SoftPress())
                .accessibilityLabel(page.name + (english ? " " + page.english : "") + "，第\(i + 1)组，共\(pages.count)组")
                .accessibilityAddTraits(on ? .isSelected : [])
            }
        }
        .padding(.bottom, -1.5)
        .zIndex(1)
    }

    /// Just words, small, at the top: she presses them to see what he did lately.
    private var latelyLink: some View {
        Button { showLately = true } label: {
            HStack(spacing: D.Space.gap) {
                Text("最近帮你做了").sized(17, .semibold)
                if english { Text("Lately").sized(15) }
                Image(systemName: "chevron.right").font(.system(size: 15, weight: .semibold)).accessibilityHidden(true)
                Spacer(minLength: 0)
            }
            .foregroundStyle(D.quietInk)
            .frame(minHeight: D.Tap.min)
            .contentShape(Rectangle())
        }
        .buttonStyle(SoftPress())
        .accessibilityLabel("最近帮你做了")
    }

    private var lately: some View {
        VStack(alignment: .leading, spacing: D.Space.gap) {
            Button { showLately = false } label: {
                HStack(spacing: D.Space.gap) {
                    Image(systemName: "chevron.left").font(.system(size: 15, weight: .semibold)).accessibilityHidden(true)
                    Text("都都的本领").sized(17, .semibold)
                    if english { Text("What he can do").sized(15) }
                    Spacer(minLength: 0)
                }
                .foregroundStyle(D.quietInk)
                .frame(minHeight: D.Tap.min)
                .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            HStack(alignment: .firstTextBaseline, spacing: D.Space.gap) {
                Text("最近帮你做了").sized(20, .heavy)
                if english { Text("Lately").sized(15) }
            }
            card(done, see: 0.75) { item in      // a quarter see-through: this page is for finding her way back, not for reading hard
                Button { again(item) } label: {
                    HStack(spacing: D.Space.inset) {
                        picture(item.icon, small: true)
                        Text(item.words).sized(17).lineLimit(2).multilineTextAlignment(.leading)
                        Spacer(minLength: 0)
                        Text(item.when).sized(15).lineLimit(1).fixedSize().foregroundStyle(D.quietInk)
                    }
                    .padding(.horizontal, D.Space.inset)
                    .padding(.vertical, D.Space.gap)
                    .frame(minHeight: D.Tap.button)
                    .contentShape(Rectangle())
                }
                .buttonStyle(RowPress())
                .accessibilityLabel(item.words + "，" + item.when)
            }
        }
    }

    /// `bare`: just the rows, because the tabs above supply the card's outline.
    private func card<Item: Identifiable, Row: View>(_ items: [Item], see: Double = 1, bare: Bool = false, @ViewBuilder row: @escaping (Item) -> Row) -> some View {
        let list = VStack(spacing: 0) {
            ForEach(items) { item in
                row(item)
                if item.id != items.last?.id { Rectangle().fill(EdgeStyle()).opacity(0.5).frame(height: 0.5).padding(.leading, D.Icon.disc + D.Space.inset * 2) }      // like iOS lists: from where the words start to the edge
            }
        }
        return Group {
            if bare {
                list
            } else {
                list
                    .background(Color.white.opacity(see), in: RoundedRectangle(cornerRadius: D.Radius.box))
                    .clipShape(RoundedRectangle(cornerRadius: D.Radius.box))          // a pressed row follows the card's corners
                    .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(.edge, lineWidth: 1))
            }
        }
    }

    private func picture(_ icon: String, small: Bool = false) -> some View {
        Image(systemName: icon).sized(small ? 17 : 20, .medium).foregroundStyle(Family.green.mark)
            .frame(width: small ? 36 : 44, height: small ? 36 : 44)
            .frame(width: 44)
            .background(Family.green.disc, in: Circle())
    }

    private func row(_ item: Ability) -> some View {
        Button { start(item) } label: {
            HStack(spacing: D.Space.inset) {
                picture(item.icon)
                VStack(alignment: .leading, spacing: D.Space.line) {
                    Text(item.name).sized(20, .bold)
                    if english { Text(item.english).sized(15) }
                    Text("「\(item.example)」").sized(15).foregroundStyle(D.quietInk)
                }
                .multilineTextAlignment(.leading)
                Spacer(minLength: 0)
            }
            .padding(.horizontal, D.Space.inset)
            .padding(.vertical, D.Space.gap)
            .frame(minHeight: D.Tap.row)
            .contentShape(Rectangle())
        }
        .buttonStyle(RowPress())
        .accessibilityLabel(item.name + "，例如：" + item.example)
    }
}


/// A sideways swipe anywhere over this view. It listens at the window next to the touches, so buttons and scrolling keep working.
/// Only a clearly sideways swipe counts, so scrolling up and down never turns the page.
private struct SideSwipe: UIViewRepresentable {
    let onSwipe: (_ left: Bool) -> Void

    func makeUIView(context: Context) -> Catcher { Catcher() }
    func updateUIView(_ view: Catcher, context: Context) { view.onSwipe = onSwipe }

    final class Catcher: UIView, UIGestureRecognizerDelegate {
        var onSwipe: ((Bool) -> Void)?
        private var pan: UIPanGestureRecognizer?

        override init(frame: CGRect) { super.init(frame: frame); isUserInteractionEnabled = false }
        required init?(coder: NSCoder) { fatalError() }

        override func didMoveToWindow() {
            super.didMoveToWindow()
            if let pan { pan.view?.removeGestureRecognizer(pan); self.pan = nil }
            guard let window else { return }
            let new = UIPanGestureRecognizer(target: self, action: #selector(panned(_:)))
            new.delegate = self
            new.cancelsTouchesInView = false
            window.addGestureRecognizer(new)
            pan = new
        }

        @objc private func panned(_ pan: UIPanGestureRecognizer) {
            guard pan.state == .ended else { return }
            let x = pan.translation(in: self).x, y = pan.translation(in: self).y
            guard abs(x) > 50, abs(x) > abs(y) * 1.5 else { return }
            onSwipe?(x < 0)
        }

        override func gestureRecognizerShouldBegin(_ gesture: UIGestureRecognizer) -> Bool {
            guard let pan = gesture as? UIPanGestureRecognizer else { return false }
            return bounds.contains(pan.location(in: self))
        }

        func gestureRecognizer(_ a: UIGestureRecognizer, shouldRecognizeSimultaneouslyWith b: UIGestureRecognizer) -> Bool { true }
    }
}


/// The outline of a folder tab: up the left side, round the top corners, down the right side. Open at the bottom.
private struct TabEdge: Shape {
    let radius: CGFloat
    func path(in rect: CGRect) -> Path {
        let r = rect.insetBy(dx: 0.75, dy: 0.75)
        var path = Path()
        path.move(to: CGPoint(x: r.minX, y: r.maxY))
        path.addLine(to: CGPoint(x: r.minX, y: r.minY + radius))
        path.addArc(center: CGPoint(x: r.minX + radius, y: r.minY + radius), radius: radius, startAngle: .degrees(180), endAngle: .degrees(270), clockwise: false)
        path.addLine(to: CGPoint(x: r.maxX - radius, y: r.minY))
        path.addArc(center: CGPoint(x: r.maxX - radius, y: r.minY + radius), radius: radius, startAngle: .degrees(270), endAngle: .degrees(360), clockwise: false)
        path.addLine(to: CGPoint(x: r.maxX, y: r.maxY))
        return path
    }
}
