import Foundation

enum ReminderTiming {
    static let offsets = [0, 10, 30, 60, 180, 1440]

    static func fireDate(for due: Date, minutes: Int, calendar: Calendar) -> Date? {
        guard offsets.contains(minutes) else { return nil }
        if minutes == 1440 {
            return calendar.date(byAdding: .day, value: -1, to: due)
        }
        return due.addingTimeInterval(-Double(minutes * 60))
    }
}
