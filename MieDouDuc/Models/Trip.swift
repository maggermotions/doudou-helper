import Foundation

/// One thing to do on the way: walk to a station, or ride a train.
struct TripStep: Identifiable {
    let id: Int
    let say: String            // out loud
    let show: String           // on screen
    let english: String
    let icon: String
    let line: String           // "7", "Q58", or empty for walking
    let color: String          // the line's own color, as on the signs
    let time: String           // "6 min", or when the train leaves
    let lat: Double?           // where a walk ends, for the map
    let lon: Double?
}

/// The way to one place. It stays until she asks for another, so it also works where there is no signal.
struct Trip {
    let to: String             // the place as the map calls it, so she can see it's the right one
    let url: URL               // the same trip in the map app
    let steps: [TripStep]
}
