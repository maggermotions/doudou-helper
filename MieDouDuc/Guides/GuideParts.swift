import SwiftUI
import UIKit

// MARK: - Pieces shared by the 做法 screens
//
// Reading screens (list, reading view, import) use the style contract: v9 components (NavTopBar, ListCard, ListRow,
// DouDouButton, DouDouChip), `D.` tokens and `.sized` text. The editor screens are plain iOS Forms in English for the
// family; their own pieces are here too, so every editor screen looks the same.

/// The background of every 做法 screen: the app's own sky colours, cream by day and lavender after sunset.
struct GuideBackground: View {
    @Environment(\.evening) private var evening
    var body: some View {
        LinearGradient(colors: evening ? [Color(hex: 0xC9C6EA), Color(hex: 0xEFE7F2)] : [Color.cream, Color(hex: 0xFFF7E6)], startPoint: .top, endPoint: .bottom)
            .ignoresSafeArea()
            .accessibilityHidden(true)
    }
}

/// Back on the left, the screen's name on the right (the mockups' top row). Back is at least 44 pt.
struct GuideTopBar<Trailing: View>: View {
    let title: String
    var backTitle = "Back"
    let back: () -> Void
    @ViewBuilder var trailing: () -> Trailing

    init(title: String, backTitle: String = "Back", back: @escaping () -> Void, @ViewBuilder trailing: @escaping () -> Trailing = { EmptyView() }) {
        self.title = title
        self.backTitle = backTitle
        self.back = back
        self.trailing = trailing
    }

    var body: some View {
        NavTopBar(backTitle: backTitle, onBack: back) {
            HStack(spacing: D.Space.gap) {
                Text(title).sized(20, .heavy).foregroundStyle(Color.ink).lineLimit(1).minimumScaleFactor(0.7)
                    .accessibilityAddTraits(.isHeader)
                trailing()
            }
        }
        .padding(.horizontal, D.Space.edge)
    }
}

/// A round button with only an icon (the pencil): a small picture in a 44 pt press area.
struct GuideIconButton: View {
    let icon: String
    let label: String
    var onPhoto = false              // white disc, for sitting on top of a photo
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Image(systemName: icon)
                .font(.system(size: 15, weight: .semibold))
                .foregroundStyle(onPhoto ? Color.ink : Color.jade)
                .frame(width: 32, height: 32)
                .background(Color.white, in: Circle())
                .overlay { if !onPhoto { Circle().strokeBorder(Color.jadeEdge, lineWidth: 1) } }
                .shadow(color: onPhoto ? DouDouTheme.cardShadow : .clear, radius: 2, y: 1)
                .frame(width: D.Tap.min, height: D.Tap.min)            // the picture is small; the press area is not
                .contentShape(Rectangle())
        }
        .buttonStyle(SoftPress())
        .accessibilityLabel(label)
    }
}

/// The step's words on warm paper with the gold line, like DouDou's bubbles: read-only.
struct GuideWords: View {
    let words: String
    var size: CGFloat = 22
    var body: some View {
        Text(words)
            .sized(size, .bold)
            .foregroundStyle(Color.ink)
            .lineSpacing(4)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(.horizontal, D.Space.edge)
            .padding(.vertical, D.Space.inset)
            .background(Color.parchment, in: RoundedRectangle(cornerRadius: D.Radius.box))
            .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(.edge, lineWidth: 1))
    }
}

// MARK: - The pulsing arrow

/// An arrow pointing right, its tip at the right middle of its frame.
private struct ArrowShape: Shape {
    func path(in r: CGRect) -> Path {
        var p = Path()
        let shaft = r.height * 0.32, head = r.width * 0.42
        p.move(to: CGPoint(x: r.minX, y: r.midY - shaft / 2))
        p.addLine(to: CGPoint(x: r.maxX - head, y: r.midY - shaft / 2))
        p.addLine(to: CGPoint(x: r.maxX - head, y: r.minY))
        p.addLine(to: CGPoint(x: r.maxX, y: r.midY))
        p.addLine(to: CGPoint(x: r.maxX - head, y: r.maxY))
        p.addLine(to: CGPoint(x: r.maxX - head, y: r.midY + shaft / 2))
        p.addLine(to: CGPoint(x: r.minX, y: r.midY + shaft / 2))
        p.closeSubpath()
        return p
    }
}

/// The red arrow and the soft, fuzzy circle just in front of its tip (about 10% opacity, no ring) that gently pulses.
/// Only the photo on screen pulses. With Reduce Motion the circle stays still.
struct PulsingArrow: View {
    let arrow: GuideArrow
    let size: CGSize                 // the photo as drawn
    var pulsing = true
    @Environment(\.accessibilityReduceMotion) private var still
    @State private var big = false

    static let length: CGFloat = 46
    static let glow: CGFloat = 64

    var body: some View {
        let tip = CGPoint(x: arrow.x * size.width, y: arrow.y * size.height)
        let ahead = CGPoint(x: tip.x + cos(arrow.angle) * Self.glow * 0.3, y: tip.y + sin(arrow.angle) * Self.glow * 0.3)
        // The arrow's middle sits half its length behind the tip.
        let middle = CGPoint(x: tip.x - cos(arrow.angle) * Self.length / 2, y: tip.y - sin(arrow.angle) * Self.length / 2)
        ZStack {
            Circle()
                .fill(DouDouTheme.ring.opacity(0.10))
                .blur(radius: 8)
                .frame(width: Self.glow, height: Self.glow)
                .scaleEffect(pulsing && !still && big ? 1.25 : 0.9)
                .position(ahead)
            ArrowShape()
                .fill(DouDouTheme.ring)
                .overlay(ArrowShape().stroke(Color.white, lineWidth: 1.5))
                .frame(width: Self.length, height: Self.length * 0.62)
                .rotationEffect(.radians(arrow.angle))
                .shadow(color: .black.opacity(0.2), radius: 1, y: 1)
                .position(middle)
        }
        .frame(width: size.width, height: size.height)
        .allowsHitTesting(false)
        .onAppear { startPulse() }
        .onChange(of: pulsing) { _, _ in startPulse() }
        .accessibilityHidden(true)
    }

    private func startPulse() {
        big = false
        guard pulsing && !still else { return }
        withAnimation(.easeInOut(duration: 1.1).repeatForever(autoreverses: true)) { big = true }
    }
}

// MARK: - One photo, with its arrow

/// The photo fitted in a 4:3 box (paper shows around a tall photo), and its arrow on top.
/// The arrow's position is relative to the picture itself, so it lands on the same spot at any screen size.
struct GuidePhotoView: View {
    let photo: GuidePhoto
    var pulsing = true
    var height: CGFloat? = nil
    /// The editor: where on the picture a finger is (0 to 1). A tap places the arrow; dragging moves it.
    var placing: ((CGPoint) -> Void)? = nil
    /// The editor: two fingers twisting, as the change since they started.
    var turning: ((Angle, _ ended: Bool) -> Void)? = nil
    @State private var twisting = false

    var body: some View {
        let image = GuidePhotos.image(photo.file)
        GeometryReader { box in
            let shown = Self.fitted(image?.size ?? CGSize(width: 4, height: 3), in: box.size)
            ZStack(alignment: .topLeading) {
                Color.parchment
                if let image {
                    Image(uiImage: image)
                        .resizable()
                        .scaledToFit()
                        .frame(width: shown.width, height: shown.height)
                        .position(x: shown.midX, y: shown.midY)
                } else {
                    Image(systemName: "photo").sized(28).foregroundStyle(D.quietInk)
                        .position(x: box.size.width / 2, y: box.size.height / 2)
                }
                if let arrow = photo.arrow {
                    PulsingArrow(arrow: arrow, size: shown.size, pulsing: pulsing)
                        .offset(x: shown.minX, y: shown.minY)
                }
            }
            .contentShape(Rectangle())
            .gesture(DragGesture(minimumDistance: 0).onChanged { finger in
                guard let placing, !twisting, shown.width > 0, shown.height > 0 else { return }
                placing(CGPoint(x: (finger.location.x - shown.minX) / shown.width, y: (finger.location.y - shown.minY) / shown.height))
            }, including: placing == nil ? .subviews : .all)
            .simultaneousGesture(RotationGesture().onChanged { angle in
                twisting = true
                turning?(angle, false)
            }.onEnded { angle in
                turning?(angle, true)
                twisting = false
            }, including: turning == nil ? .subviews : .all)
        }
        .aspectRatio(4 / 3, contentMode: .fit)
        .frame(height: height)
        .clipShape(RoundedRectangle(cornerRadius: D.Radius.box))
        .accessibilityElement()
        .accessibilityLabel(photo.arrow == nil ? "相片" : "相片，红色箭头指着要看的地方")
    }

    /// Where a picture of `image` size sits when fitted into `box`.
    static func fitted(_ image: CGSize, in box: CGSize) -> CGRect {
        guard image.width > 0, image.height > 0 else { return CGRect(origin: .zero, size: box) }
        let scale = min(box.width / image.width, box.height / image.height)
        let size = CGSize(width: image.width * scale, height: image.height * scale)
        return CGRect(x: (box.width - size.width) / 2, y: (box.height - size.height) / 2, width: size.width, height: size.height)
    }
}

// MARK: - Up to 3 photos: swipe between them

/// Swipe between a step's photos. Dots (with ◀ ▶ either side) show only when there are 2 or 3; no counter, no help text.
struct PhotoCarousel<Corner: View>: View {
    let photos: [GuidePhoto]
    @Binding var index: Int
    var active = true                         // false: this step is not on screen, so nothing pulses
    @ViewBuilder var corner: (Int) -> Corner  // something on the top right of the photo (the editor's pencil)

    init(photos: [GuidePhoto], index: Binding<Int>, active: Bool = true, @ViewBuilder corner: @escaping (Int) -> Corner = { _ in EmptyView() }) {
        self.photos = photos
        _index = index
        self.active = active
        self.corner = corner
    }

    var body: some View {
        VStack(spacing: D.Space.inline) {
            TabView(selection: $index) {
                ForEach(Array(photos.enumerated()), id: \.element.id) { i, photo in
                    GuidePhotoView(photo: photo, pulsing: active && i == index)
                        .overlay(alignment: .topTrailing) { corner(i) }
                        .tag(i)
                }
            }
            .tabViewStyle(.page(indexDisplayMode: .never))
            .aspectRatio(4 / 3, contentMode: .fit)
            if photos.count > 1 { dots }
        }
        .onChange(of: photos.count) { _, count in if index >= count { index = max(0, count - 1) } }
    }

    private var dots: some View {
        HStack(spacing: D.Space.gap) {
            turn("arrowtriangle.left.fill", label: "上一张", by: -1)
            ForEach(photos.indices, id: \.self) { i in
                Circle().fill(i == index ? Color.jade : Color.gold.opacity(0.6)).frame(width: 9, height: 9)
            }
            turn("arrowtriangle.right.fill", label: "下一张", by: 1)
        }
        .accessibilityElement(children: .contain)
    }

    private func turn(_ icon: String, label: String, by step: Int) -> some View {
        let next = index + step
        return Button { withAnimation { index = next } } label: {
            Image(systemName: icon).font(.system(size: 14)).foregroundStyle(Color.jade)
                .frame(width: D.Tap.min, height: D.Tap.min)
                .contentShape(Rectangle())
        }
        .buttonStyle(SoftPress())
        .disabled(!photos.indices.contains(next))
        .accessibilityLabel(label)
    }
}

// MARK: - Editor pieces (plain iOS, English)

/// A plain row in an editor list: a small icon and words in quiet ink. Never red; a delete is guarded by an alert.
struct QuietRow: View {
    let icon: String
    let title: String
    var tint: Color = Color.ink
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Label(title, systemImage: icon)
                .foregroundStyle(tint)
                .frame(maxWidth: .infinity, minHeight: D.Tap.min, alignment: .leading)
                .contentShape(Rectangle())
        }
        .buttonStyle(.borderless)
    }
}

/// Trigger words as small chips, each with its own remove button, and "+ Add word".
struct WordChips: View {
    @Binding var words: [String]
    @State private var adding = false
    @State private var newWord = ""

    var body: some View {
        WrapLayout(spacing: 6) {
            ForEach(words, id: \.self) { word in
                HStack(spacing: 2) {
                    Text(word).font(.subheadline.weight(.semibold)).foregroundStyle(Color.jadeInk)
                    Button { words.removeAll { $0 == word } } label: {
                        Image(systemName: "xmark").font(.caption2.weight(.bold)).foregroundStyle(Color.jadeInk)
                            .frame(width: D.Tap.min, height: D.Tap.min)
                            .contentShape(Rectangle())
                    }
                    .buttonStyle(.borderless)
                    .accessibilityLabel("Remove \(word)")
                }
                .padding(.leading, 10)
                .background(Color.celadon, in: RoundedRectangle(cornerRadius: D.Radius.box))
            }
            Button("+ Add word") { newWord = ""; adding = true }
                .font(.subheadline.weight(.semibold))
                .frame(minHeight: D.Tap.min)
                .buttonStyle(.borderless)
                .foregroundStyle(Color.jade)
        }
        .alert("Add a trigger word", isPresented: $adding) {
            TextField("洗衣机", text: $newWord)
            Button("Cancel", role: .cancel) {}
            Button("Add") {
                let word = newWord.trimmingCharacters(in: .whitespacesAndNewlines)
                if !word.isEmpty && !words.contains(word) { words.append(word) }
            }
        } message: {
            Text("Saying this word to DouDou opens the guide.")
        }
    }
}

/// Lays chips out in rows, wrapping to the next line when the row is full.
struct WrapLayout: Layout {
    var spacing: CGFloat = 6

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let rows = arrange(width: proposal.width ?? .infinity, subviews: subviews)
        let height = rows.reduce(0) { $0 + $1.height } + spacing * CGFloat(max(0, rows.count - 1))
        let width = rows.map(\.width).max() ?? 0
        return CGSize(width: proposal.width ?? width, height: height)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        var y = bounds.minY
        for row in arrange(width: bounds.width, subviews: subviews) {
            var x = bounds.minX
            for index in row.items {
                let size = subviews[index].sizeThatFits(.unspecified)
                subviews[index].place(at: CGPoint(x: x, y: y + (row.height - size.height) / 2), proposal: ProposedViewSize(size))
                x += size.width + spacing
            }
            y += row.height + spacing
        }
    }

    private struct Row { var items: [Int] = []; var width: CGFloat = 0; var height: CGFloat = 0 }

    private func arrange(width: CGFloat, subviews: Subviews) -> [Row] {
        var rows: [Row] = [Row()]
        for index in subviews.indices {
            let size = subviews[index].sizeThatFits(.unspecified)
            if !rows[rows.count - 1].items.isEmpty && rows[rows.count - 1].width + spacing + size.width > width { rows.append(Row()) }
            var row = rows[rows.count - 1]
            row.width += (row.items.isEmpty ? 0 : spacing) + size.width
            row.height = max(row.height, size.height)
            row.items.append(index)
            rows[rows.count - 1] = row
        }
        return rows
    }
}

/// The editor screens' look: a plain grouped Form on the app's own background.
extension View {
    func guideEditorStyle() -> some View {
        scrollContentBackground(.hidden)
            .background(GuideBackground())
            .tint(Color.jade)
    }
}
