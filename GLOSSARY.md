# Pi pstack adapter

Runs Cursor's official pstack plugin inside Pi from an unmodified upstream checkout. These terms name the host-side pieces the adapter maps upstream pstack concepts onto.

## Language

**Question provider**:
A Pi extension that registers a callable tool letting a workflow ask the user structured multiple-choice questions.
_Avoid_: ask tool, question extension

**structured-question**:
The capability that a session has a question provider. `pi-ask-user` (`ask_user`) and `@juicesharp/rpiv-ask-user-question` (`ask_user_question`) both provide it.
_Avoid_: question capability

**Host mapping**:
The table in a generated wrapper that tells the model what to do instead of a Cursor-only tool, path, or model slug.
_Avoid_: mapping table, conversion table
