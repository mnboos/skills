# Worked examples

## Validate a stored record before indexing it

Adapted from garmin-voicenotes commit `8c2ccc0` (strict Monkey C typing).

**Before.** A stored note carries audio format as positional data. Passing
that representation through the application leaves consumers responsible for
interpreting container, codec, sample frequency, and channel count.

**After.** A decoder checks that the stored value is an array with exactly
four elements before reading any positions. It checks that each field is
numeric and returns a typed `NoteFormat` with named fields. Keep the
existing four-field storage layout so previously saved notes still load.

**Check.** A previously saved valid record yields the same four values.
A malformed record follows the agreed invalid-record path. The Garmin
decoder raises `InvalidValueException`. When adapting this pattern, use
the current caller's failure contract and treat any change to it as a
separate behavior decision.

## Give stored settings one owner

Adapted from garmin-voicenotes-companion commit `b889b39` (centralized
stored settings).

**Before.** The settings UI and transcription code each know which raw
preferences to read. This spreads knowledge of persisted keys and defaults
across callers.

**After.** A typed transcription preferences store owns the persisted keys,
defaults, and interpretation. The settings UI and transcription code call
that store. Apply the same approach to saved transcripts through their own
store, since they have a separate persistence contract.

**Check.** Open data written by the previous version. Confirm that existing
settings and transcripts still resolve, absent settings use the same defaults,
and an update writes values the existing format can read.
