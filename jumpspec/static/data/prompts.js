// Demo prompts written for this page (not benchmark items).
// placeholder: true means the answers are sample text, to be replaced by real Qwen3.8-27B outputs.
window.JS_PROMPTS = { placeholder: true, prompts: [
{ category: "Math", label: "Train platform", prompt: "A train leaves at 9:40 and travels 150 km at 60 km/h. It waits 12 minutes at the next station, then travels another 90 km at 75 km/h. When does it arrive?",
output: `Split the trip into three parts and add up the time each one takes.

**Step 1: the first leg.**
The train covers 150 km at 60 km/h.
150 ÷ 60 = 2.5 hours, which is 2 hours 30 minutes.
Leaving at 9:40, it reaches the station at 12:10.

**Step 2: the stop.**
It waits 12 minutes at the station.
12:10 plus 12 minutes is 12:22.

**Step 3: the second leg.**
The train covers 90 km at 75 km/h.
90 ÷ 75 = 1.2 hours. The 0.2 hours are 0.2 × 60 = 12 minutes, so this leg takes 1 hour 12 minutes.
12:22 plus 1 hour 12 minutes is 13:34.

**Check with the total time.**
First leg: 150 minutes.
Stop: 12 minutes.
Second leg: 72 minutes.
Total: 150 + 12 + 72 = 234 minutes, which is 3 hours 54 minutes.
9:40 plus 3 hours 54 minutes is 13:34, the same result.

**Average speed, including the stop.**
The train covers 150 + 90 = 240 km in 3.9 hours.
240 ÷ 3.9 is about 61.5 km/h.

**Answer:** the train arrives at **13:34**.` },
{ category: "Code", label: "Merge intervals", prompt: "Write a Python function that merges overlapping intervals and returns them sorted by start. Include a few tests.",
output: `def merge_intervals(intervals):
    """Merge overlapping intervals.

    Args:
        intervals: list of (start, end) pairs with start <= end.

    Returns:
        A list of merged (start, end) pairs, sorted by start.
    """
    if not intervals:
        return []

    ordered = sorted(intervals)
    merged = [ordered[0]]

    for start, end in ordered[1:]:
        last_start, last_end = merged[-1]
        if start <= last_end:
            # The interval overlaps the last one, so extend it.
            merged[-1] = (last_start, max(last_end, end))
        else:
            merged.append((start, end))

    return merged


def test_merge_intervals():
    # No intervals
    assert merge_intervals([]) == []

    # A single interval stays as it is
    assert merge_intervals([(1, 4)]) == [(1, 4)]

    # Overlapping intervals become one
    assert merge_intervals([(1, 3), (2, 6)]) == [(1, 6)]

    # Touching intervals also merge
    assert merge_intervals([(1, 2), (2, 5)]) == [(1, 5)]

    # Separate intervals come back sorted
    assert merge_intervals([(8, 9), (1, 2)]) == [(1, 2), (8, 9)]

    # An interval inside another one disappears
    assert merge_intervals([(1, 10), (3, 4)]) == [(1, 10)]


if __name__ == "__main__":
    test_merge_intervals()
    print("All tests passed.")

# Sorting takes O(n log n) time and the scan takes O(n).
# The result uses O(n) extra space.` },
{ category: "Chat", label: "Moving abroad", prompt: "I am moving to Seoul for work next month and I do not speak Korean. What should I sort out in my first week?",
output: `Congratulations on the move! The first week goes more smoothly if you settle the things that everything else depends on.

**Day 1 and 2: stay connected.**
Get a SIM card or an eSIM at the airport. Many services in Korea confirm your identity with a local phone number, so this unlocks most of the other steps. Pick up a transit card at a convenience store too. It works on the subway, on buses and in many taxis.

**Day 2 and 3: start your paperwork.**
Book your appointment for the residence card as early as you can, because slots fill up. Bring your passport, a photo, your work documents and proof of address. Ask your employer whether someone can come with you.

**Day 3 and 4: sort out money.**
You can usually open a basic bank account with your passport and proof of employment. Some features stay limited until the residence card arrives, so keep a card from home that works abroad.

**Day 4 and 5: learn your neighbourhood.**
Find the nearest clinic, pharmacy and supermarket. Ask your building manager how recycling works, since waste is sorted carefully and the rules differ by area.

**All week: a little Korean.**
Learning to read Hangul takes only a few evenings and helps right away with menus and signs. A translation app with a camera covers the rest.

One last tip: keep photos of all your documents on your phone. You will be asked for them more often than you expect.

Would you like a checklist you can print, or help with finding a place to live?` },
{ category: "Know.", label: "Why ice floats", prompt: "Why does ice float on water, and why does that matter for life in lakes?",
output: `Ice floats because water becomes less dense when it freezes, which is unusual for a liquid.

**Why the density drops.**
A water molecule can form hydrogen bonds with up to four neighbours. In liquid water these bonds keep breaking and forming again, so the molecules pack fairly close together. When water freezes, each molecule settles into a fixed position with four neighbours around it. This open, hexagonal structure leaves more empty space than the liquid has. Ice is therefore about 9% less dense than water, and it floats with roughly nine tenths of its volume below the surface.

**The special role of 4 °C.**
Fresh water is densest at about 4 °C. As a lake cools in autumn, the cold surface water sinks and warmer water rises, until the whole lake reaches about 4 °C. If the surface cools further, that water becomes lighter and stays on top. The lake then freezes from the top down.

**Why this matters for life.**
1. The ice forms a lid that insulates the water below from cold air.
2. The water near the bottom stays close to 4 °C, so fish and other animals can survive the winter there.
3. The mixing in autumn and spring carries oxygen down and nutrients up.

If ice were denser than water, it would sink. Lakes would freeze from the bottom up, and shallow ones could freeze solid.

**In short:** hydrogen bonds hold ice in an open structure, the lower density makes it float, and the floating layer protects the life below it.` }
] };
