# Changelog: overnight improvements (2026-12-10)

Everything below is in `src/page.html`, built with `./build.sh`, and checked in the browser preview.
**Not committed, not pushed, and the Claude artifact has not been republished.** The live site is unchanged until you push.

## Round 1: cooking features
- **Keep screen on** button on every recipe page, so the phone doesn't dim mid-recipe. It only works on recipe pages, and the browser turns it off when you switch apps. If the browser refuses, it says so.
- **Tap-to-start timers** inside method steps. "30 mins", "1 hour", "15 mins" and similar become buttons: tap to start (⏲ 29:58), tap to pause (⏸), tap again to resume. When a timer finishes there is a beep, a vibration, a toast and "✓ done". Timers keep counting if you open another recipe. Tapping a timer doesn't tick off its step. Things like "170 degrees", "1 inch" and "1/4th cup" are not turned into timers.
- **Share** button: sends the recipe as tidy plain text (title, ingredients, numbered method, notes) through the phone's share sheet. On laptops it copies the text instead.
- **Print** button plus a print layout: no backgrounds or buttons, ink-friendly, two columns, nothing split across pages.
- **Faster fonts**: dropped 2 font weights the page never used. It should look identical.

## Round 2: accessibility, reliability, polish (multi-agent)
- **Dialogs** (delete, sync, crop, photo viewer): keyboard focus starts on the safe "Keep it" button and Tab stays inside the dialog. Escape returns you to where you were, and the page behind can't be clicked. Tall dialogs now scroll on small phones. The photo viewer has a close (×) button. The crop tool cleans up after itself when cancelled.
- **Search**: works with screen readers (combobox), arrow keys and Enter. It closes when you tab away. Tapping a result can't get lost on Safari. Highlighting no longer breaks when you type several words (e.g. "garlic a").
- **Filters**: selected chips show a ✓, and the selected crew friend gets an outline, so state isn't shown by colour alone. Keyboard focus stays on the chip you pressed.
- **Contrast**: the eyebrow text, Delete button, soft grey text and pink button now all pass WCAG AA (4.5:1). Focus rings are visible on the search and form fields. Delete is readable in dark mode too.
- **Bigger tap targets on phones**: filter chips and "All recipes" are 44px tall, and the photo × is 36px.
- **Photo pickers** (add, more photos, restore backup) work with the keyboard.
- **Saving**: a failed save no longer uploads photos twice on retry, and a photo that can't be saved now says so instead of disappearing.
- **Photo reading**: leaving the Add page mid-read no longer leaves a dead spinner.
- **Sync**: a photo upload can no longer overwrite an edit made while it was uploading.
- **Keep screen on**: fixed a double-tap race that could leave the screen lock on.
- Harmless "transition skipped" console errors silenced.

## Round 3: cooking features, data safety, smoothness (8 builders in parallel)
- **👩‍🍳 Cook mode**: a full-screen view with one step at a time in big text.
  - Move between steps with swipe, the Back/Next buttons or the arrow keys. Progress dots show where you are, an Ingredients button shows the list, and the last step ends with "Done ♡".
  - The screen stays on while it's open, and timers work inside it.
  - Steps you move past are ticked on the recipe page.
- **Check-offs remembered**: ticked ingredients and steps survive closing the browser. They are saved per recipe on this device, and "↺ Start fresh" clears them.
- **✓ I cooked this**: logs the date and shows "Cooked 2× · last 10 Dec" on the recipe and "cooked 2×" on its card.
- **Tidier buttons**: the recipe page shows Cook · Favourite · Keep screen on · I cooked this. Edit, Print, Share and Delete moved into "⋯ More", which closes on an outside click or Escape.
- **Home page**:
  - a **Sort** menu (Newest / A–Z / Recently cooked / Favourites first) that remembers its setting
  - a greeting that changes with the time of day
  - a **Today's pick** that stays the same all day and prefers recipes not cooked recently
- **Data safety (sync)**:
  - Edits can't be lost when two devices' clocks disagree.
  - A deleted recipe can't come back to life, including when you delete during a sync.
  - One broken record can't stop the sync or blank the page, because synced and restored data is cleaned first.
  - Photos are only removed from the cloud after the delete is final.
  - Restoring a backup never overwrites newer recipes.
  - If the browser can't save at all, a warning appears.
  - The phone is asked to keep the storage permanently.
- **Smoother on phones**:
  - Off-screen mascots pause their animations, and the eye-following only runs with a mouse.
  - No scroll parallax and no heavy blur/blend effects on touch screens.
  - The search box doesn't rebuild the whole page on every keystroke.
- **Dark mode**: mascot outlines are now visible. Polaroids, pills and borders no longer glare, and the sync badge is readable. A dark-mode user no longer sees a flash of the wrong theme on load.
- **Offline / updates**:
  - The app now notices new versions and shows "New version ready — tap to refresh" (it never reloads on its own while she's editing).
  - A missing file can't block updates any more, broken responses are no longer cached forever, and a slow connection falls back to the offline copy after 4 s.
  - `build.sh` now stops if a file the offline cache expects is missing.
- **Integration fix**: cook mode and the saved check-offs were built separately, and testing them together found a crash, which is now fixed.

## Round 4: ratings, surprise, phone polish, fixes
- **♥ Rate recipes 1–5**: hearts on each recipe ("Not for me" … "Loved it"). Cards show ♥♥♥♥♡, and the Sort menu gained "Top rated". Filled and outline hearts differ in shape, not just colour.
- **🎲 Surprise me**: shuffles the mascots, then picks a recipe. It leans towards ones you haven't cooked lately and towards favourites, and offers "Let's cook this ♡" or "Another one".
- **Phone layout**:
  - The recipe buttons sit in a tidy 2-column grid.
  - Small text is bigger and margins are tighter.
  - No sideways wobble, and checkboxes line up with the first line of text.
  - Shadows have a softer pink tint.
- **Reliability**:
  - Editing a recipe that changed in the meantime no longer reverts it.
  - Dropping a photo just outside the box no longer navigates away and loses the form.
  - Timers stop when their recipe is deleted or its steps change.
  - Memory leaks from photo previews are fixed.
  - One corrupt saved recipe can't crash the app.
  - If the recipe box can't be opened, she's told, and the sample recipes are never shown over her real ones.
- **Offline fix**: a timing bug meant pages, photos and fonts were sometimes not saved for offline use. A test harness found it, and it now passes all 16 scenarios.
- **Accessibility**:
  - Focus returns to the right place after closing cook mode or clearing ticks.
  - Stronger pink for links and buttons.
  - Readable Delete text and Ingredients toggle in dark mode.
  - 44px tap targets for timers, buttons and links.
  - The update toast is announced.

- **Review fixes**: focus returns to Surprise me after closing it. Esc now closes an open photo even when the More menu was open. The dark-mode Delete confirm button is readable again. A malformed "cooked" entry from a backup can't break the home page.

## Round 5: shopping list, floating timer, smoother motion, design refresh
- **🛒 Shopping list**: "⋯ More → Add to shopping list" adds the ingredients you haven't ticked, without duplicates. A cart button in the header shows the count.
  - The list is grouped by recipe. Tick items as you shop; ticked items are struck through with a ✓.
  - "Clear ticked", "Clear all" and "Share list".
- **⏲ Floating timer**: a small pill at the bottom shows the next timer from any page ("⏲ 29:52 · Brownies"). Tapping it opens the recipe.
  - Timers now survive closing the app.
  - When one finishes, the pill pulses "⏰ Done!".
- **Smoother motion**:
  - One consistent "spring" easing everywhere.
  - Buttons give gentle press feedback.
  - Cards lift a little less, and only with a mouse, so they don't stay lifted after a tap on phones.
  - Faster card entrance, and a soft fade and slide between pages.
  - The toast fades in and out, dialogs open with a soft scale-in, and checkbox ticks pop.
  - All of it is switched off for people who prefer reduced motion.
- **Design refresh**:
  - Consistent spacing and corner sizes.
  - Thinner, calmer borders and a slimmer header line.
  - A clear search focus ring and one consistent focus ring style.
  - Tidier chips and cards, and the empty state is a taped paper note.
  - Light-mode text on yellow and orange recipes now meets contrast rules (it was too faint).

## Round 6: scaler, notes, smarter search
- **½× · 1× · 2× · 3× servings scaler** above the ingredients. It changes the amounts shown (50% chocolate stays 50%), and "Serves 5-6 → 10–12" updates to match. It's display only: her saved recipe never changes.
- **My notes ✎**: a sticky note on every recipe for "less sugar next time" and the like. Tap it to write; Ctrl/⌘+Enter saves and Esc cancels.
- **Smarter search**:
  - Each result shows where it matched ("in ingredients: …butter…").
  - The 5 most recent searches appear when the box is empty.
  - Esc clears the box, then closes the list.
  - The no-results message suggests trying an ingredient instead.

- **Fixes**: the timer pill was white-on-white in light mode. Reduced motion is now respected in older Safari. Toasts no longer cover the timer pill. The shopping list no longer flashes when it changes.

## Round 7: easier navigation
- **Jump bar** on recipes: Ingredients · Method · My notes · Photos. It stays under the header and marks where you are with bold and an underline.
- **← Previous / Next →** recipe at the bottom of each recipe, following the home page's current sort and filter. On a phone you can swipe left or right; on a keyboard, [ and ].
- **Back to where you were**: returning home restores your scroll position, and "← All recipes" behaves like the browser's Back button.
- **↑ Back to top** button on long pages. It moves up out of the way of the timer pill.
- **Shortcuts**: / searches, Esc goes back home, and ? lists all the shortcuts.
- Decision for you: Previous/Next replace the page in the browser's history, so Back always goes home rather than stepping through every recipe you viewed. Say if you'd prefer the other way.

## Questions for Anje (nothing changed, her words kept as written)
- Brownies: step 4 says "caster sugar" but the list says "Granulated sugar". Are they the same?
- Brownies: is 170 / 180 degrees in °C?
- Mustard Fish **"Spl."**: what does it stand for? (Probably "Special"; left as written.)
- None of the three recipes has "Serves" or "Time" filled in. Add them if she wants them on the cards.

## Decisions for you
- **Supabase security, please check**: the database rules let *any* signed-in account read and change all recipes. That's safe only while sign-ups stay **disabled** in Supabase → Authentication → Settings (my notes say they are, but please confirm). Optional hardening: restrict the policies to Anje's email, and limit the photos bucket to JPEGs under 3 MB.
- Testing note: the preview tool uses an old scratch folder path in `~/Desktop/.claude/launch.json`. I copied builds there rather than edit that file.
- Pushing to GitHub Pages and republishing the artifact were left for you.
- The recipe page now has 6 buttons (Favourite, Keep screen on, Edit, Print, Share, Delete). They wrap fine on a phone. If it feels busy, Print could be hidden on phones.
