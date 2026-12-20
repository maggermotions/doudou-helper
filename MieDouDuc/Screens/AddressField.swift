import MapKit
import SwiftUI

/// Typing an address, with Apple Maps suggesting real ones as you type. Pressing one fills in the whole address.
@MainActor
final class AddressHelper: NSObject, ObservableObject, MKLocalSearchCompleterDelegate {
    @Published var found: [MKLocalSearchCompletion] = []
    private let completer = MKLocalSearchCompleter()

    override init() {
        super.init()
        completer.delegate = self
        completer.resultTypes = .address
        completer.region = MKCoordinateRegion(center: CLLocationCoordinate2D(latitude: 40.74, longitude: -73.90), latitudinalMeters: 80000, longitudinalMeters: 80000)
    }

    func look(_ words: String) {
        if words.trimmingCharacters(in: .whitespaces).count < 3 { found = []; return }
        completer.queryFragment = words
    }

    nonisolated func completerDidUpdateResults(_ completer: MKLocalSearchCompleter) {
        let results = Array(completer.results.prefix(4))
        Task { @MainActor in self.found = results }
    }

    nonisolated func completer(_ completer: MKLocalSearchCompleter, didFailWithError error: Error) {
        Task { @MainActor in self.found = [] }
    }
}

struct AddressField: View {
    @Binding var address: String
    @StateObject private var helper = AddressHelper()
    @State private var typing = false
    @FocusState private var focused: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            TextField("Street, city, state", text: $address)
                .textContentType(.fullStreetAddress)
                .autocorrectionDisabled()
                .focused($focused)
                .frame(minHeight: D.Tap.min)
                .onChange(of: address) { _, now in if typing { helper.look(now) } }
                .onChange(of: focused) { _, now in typing = now; if !now { helper.found = [] } }
            ForEach(helper.found, id: \.self) { place in
                Button {
                    typing = false
                    address = [place.title, place.subtitle].filter { !$0.isEmpty }.joined(separator: ", ")
                    helper.found = []
                    focused = false
                } label: {
                    VStack(alignment: .leading, spacing: D.Space.line) {
                        Text(place.title).font(.body)
                        if !place.subtitle.isEmpty { Text(place.subtitle).font(.footnote).foregroundStyle(.secondary) }
                    }
                    .frame(maxWidth: .infinity, minHeight: D.Tap.min, alignment: .leading)
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                Divider()
            }
        }
    }
}
