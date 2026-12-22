import AVFoundation
import SwiftUI
import Translation
import UIKit

/// Which of the iPhone's voices he uses. Each change is played at once.
struct VoiceSection: View {
    let voices: [VoiceChoice]
    @EnvironmentObject private var store: Store
    @EnvironmentObject private var assistant: Assistant

    var body: some View {
        Section {
            Picker("iPhone voice", selection: $store.voiceID) {
                Text("Best available").tag("")
                ForEach(voices) { Text($0.name).tag($0.id) }
            }
            .onChange(of: store.voiceID) { assistant.sayHello() }
            Button("Hear him") { assistant.sayHello() }
        } header: {
            Text("His voice")
        } footer: {
            Text("For a more natural voice, download one in the iPhone's Settings > Accessibility, under the voices for Chinese (Hong Kong), then pick it under iPhone voice.")
        }
    }
}

/// Names and addresses the family fills in.
struct PlacesList: View {
    @EnvironmentObject private var store: Store
    @EnvironmentObject private var assistant: Assistant
    @State private var note = ""

    var body: some View {
        ForEach($store.places) { $place in
            HStack(spacing: D.Space.gap) {
                VStack(alignment: .leading, spacing: D.Space.inline) {
                    TextField("Name", text: $place.name).font(.body.weight(.semibold))
                    TextField("Street, city, state", text: $place.address).textContentType(.fullStreetAddress).font(.subheadline)
                    TextField("Phone", text: Binding(get: { place.phone ?? "" }, set: { place.phone = $0.isEmpty ? nil : $0 })).keyboardType(.phonePad).font(.subheadline)
                }
                Button { store.places.removeAll { $0.id == place.id } } label: {
                    Image(systemName: "minus.circle.fill").font(.title3).foregroundStyle(D.quietInk).frame(width: D.Tap.min, height: D.Tap.min).contentShape(Rectangle())          // delete is never red
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Remove " + place.name)
            }
        }
        Button("Add a place") { store.places.append(Place()) }
        Button("Choose from Contacts") {
            assistant.actions.chooseContact { name, address, phone in
                store.places.append(Place(name: name, address: address, phone: phone.isEmpty ? nil : phone))
                note = address.isEmpty ? "That card has no address. Type it under the name." : ""
            }
        }
        Button("Check what he sees in Contacts") { Task { note = await assistant.actions.contactsNote() } }
        if !note.isEmpty { Text(note).font(.footnote) }
    }
}

struct HowToEditor: View {
    @Binding var item: HowTo

    var body: some View {
        Form {
            Section("What it is, in Chinese") { TextField("吸尘机", text: $item.title) }
            Section {
                TextField("扫地机 机械人", text: $item.keywords)
            } header: {
                Text("Other words she might use")
            } footer: {
                Text("Separate with spaces.")
            }
            Section {
                TextEditor(text: $item.steps).frame(minHeight: 220)
            } header: {
                Text("Steps, one per line, in Chinese")
            } footer: {
                Text("Example: 揿中间个大掣")
            }
        }
        .navigationTitle("Instructions")
    }
}
