export default function SuggestedQuestions({ questions = [], onPick, disabled }) {
  if (!questions.length) return null;
  return (<div className="suggestions" aria-label="Suggested questions">
    {questions.map((q) => <button key={q} className="chip" disabled={disabled} onClick={() => onPick(q)}>{q}</button>)}
  </div>);
}
