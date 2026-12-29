package dio.jornadaestudo.application;

import java.text.Normalizer;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class StudyDateParser {

    private static final DateTimeFormatter BR_FULL = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final Pattern BR_SHORT_PATTERN = Pattern.compile("^(\\d{1,2})/(\\d{1,2})$");
    private static final Pattern DAYS_AGO_PATTERN = Pattern.compile("(\\d{1,3})\\s*dias?\\s*atras");
    private static final Pattern HA_DAYS_PATTERN = Pattern.compile("ha\\s*(\\d{1,3})\\s*dias?");
    private static final Pattern DAY_OF_MONTH_PATTERN = Pattern.compile("^dia\\s*(\\d{1,2})$");

    private static final Map<String, DayOfWeek> PT_WEEKDAYS = Map.ofEntries(
            Map.entry("segunda", DayOfWeek.MONDAY),
            Map.entry("segunda-feira", DayOfWeek.MONDAY),
            Map.entry("terca", DayOfWeek.TUESDAY),
            Map.entry("terca-feira", DayOfWeek.TUESDAY),
            Map.entry("quarta", DayOfWeek.WEDNESDAY),
            Map.entry("quarta-feira", DayOfWeek.WEDNESDAY),
            Map.entry("quinta", DayOfWeek.THURSDAY),
            Map.entry("quinta-feira", DayOfWeek.THURSDAY),
            Map.entry("sexta", DayOfWeek.FRIDAY),
            Map.entry("sexta-feira", DayOfWeek.FRIDAY),
            Map.entry("sabado", DayOfWeek.SATURDAY),
            Map.entry("domingo", DayOfWeek.SUNDAY)
    );

    private static final Map<DayOfWeek, String> WEEKDAY_LABELS = Map.of(
            DayOfWeek.MONDAY, "segunda-feira",
            DayOfWeek.TUESDAY, "terça-feira",
            DayOfWeek.WEDNESDAY, "quarta-feira",
            DayOfWeek.THURSDAY, "quinta-feira",
            DayOfWeek.FRIDAY, "sexta-feira",
            DayOfWeek.SATURDAY, "sábado",
            DayOfWeek.SUNDAY, "domingo"
    );

    private StudyDateParser() {
    }

    public static LocalDate parseOrToday(String raw, LocalDate today) {
        LocalDate base = today != null ? today : LocalDate.now();
        if (raw == null || raw.isBlank()) {
            return base;
        }

        String trimmed = raw.trim();

        // 1. ISO YYYY-MM-DD
        try {
            return LocalDate.parse(trimmed);
        } catch (DateTimeParseException ignored) {
        }

        // 2. Full BR date DD/MM/YYYY
        try {
            return LocalDate.parse(trimmed, BR_FULL);
        } catch (DateTimeParseException ignored) {
        }

        // 3. Short BR date DD/MM (assume current year, or previous year if date would be in the future)
        Matcher shortMatch = BR_SHORT_PATTERN.matcher(trimmed);
        if (shortMatch.matches()) {
            int day = Integer.parseInt(shortMatch.group(1));
            int month = Integer.parseInt(shortMatch.group(2));
            try {
                LocalDate candidate = LocalDate.of(base.getYear(), month, day);
                if (candidate.isAfter(base)) {
                    candidate = candidate.minusYears(1);
                }
                return candidate;
            } catch (Exception ignored) {
            }
        }

        // 4. Natural Portuguese expressions
        String normalized = Normalizer.normalize(trimmed, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("\\s+", " ")
                .trim();

        if (normalized.equals("hoje") || normalized.equals("agora")) {
            return base;
        }
        if (normalized.equals("ontem")) {
            return base.minusDays(1);
        }
        if (normalized.equals("anteontem") || normalized.equals("antes de ontem")) {
            return base.minusDays(2);
        }

        Matcher daysAgoMatcher = DAYS_AGO_PATTERN.matcher(normalized);
        if (daysAgoMatcher.find()) {
            int days = Integer.parseInt(daysAgoMatcher.group(1));
            return base.minusDays(days);
        }

        Matcher haDaysMatcher = HA_DAYS_PATTERN.matcher(normalized);
        if (haDaysMatcher.find()) {
            int days = Integer.parseInt(haDaysMatcher.group(1));
            return base.minusDays(days);
        }

        Matcher dayOfMonthMatcher = DAY_OF_MONTH_PATTERN.matcher(normalized);
        if (dayOfMonthMatcher.matches()) {
            int day = Integer.parseInt(dayOfMonthMatcher.group(1));
            try {
                LocalDate candidate = base.withDayOfMonth(day);
                if (candidate.isAfter(base)) {
                    candidate = candidate.minusMonths(1);
                }
                return candidate;
            } catch (Exception ignored) {
            }
        }

        // 5. Portuguese weekday ("quinta", "segunda passada", "no domingo")
        for (Map.Entry<String, DayOfWeek> entry : PT_WEEKDAYS.entrySet()) {
            if (normalized.contains(entry.getKey())) {
                return resolveMostRecentWeekday(base, entry.getValue());
            }
        }

        return base;
    }

    public static String weekdayName(LocalDate date) {
        return WEEKDAY_LABELS.getOrDefault(date.getDayOfWeek(), "");
    }

    public static String formatRecentCalendarForPrompt(LocalDate today, int daysBack) {
        var sb = new StringBuilder();
        for (int i = 0; i < daysBack; i++) {
            LocalDate date = today.minusDays(i);
            String tag = switch (i) {
                case 0 -> " (hoje)";
                case 1 -> " (ontem)";
                case 2 -> " (anteontem)";
                default -> "";
            };
            sb.append("- ")
                    .append(weekdayName(date))
                    .append(", ")
                    .append(date)
                    .append(tag)
                    .append("\n");
        }
        return sb.toString().trim();
    }

    private static LocalDate resolveMostRecentWeekday(LocalDate base, DayOfWeek target) {
        LocalDate cursor = base;
        for (int i = 0; i < 7; i++) {
            if (cursor.getDayOfWeek() == target) {
                return cursor;
            }
            cursor = cursor.minusDays(1);
        }
        return base;
    }
}
