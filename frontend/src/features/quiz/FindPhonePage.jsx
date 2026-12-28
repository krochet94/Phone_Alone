import React, { useState } from "react";
import { Link, useSearchParams } from "react-router";
import MetaData from "../../components/layouts/MetaData";
import Loader from "../../components/layouts/Loader";
import { useCatalog } from "../../lib/useCatalog";
import { QUESTIONS, brandOptions, isComplete } from "./score";
import QuizResults from "./QuizResults";
import "./quiz.css";

const Question = ({ question, options, value, onChange }) => (
  <fieldset>
    <legend>{question.title}</legend>
    <div className="quiz-options">
      {options.map((o) => {
        const id = `q-${question.key}-${o.value}`;
        return (
          <div className="quiz-option" key={o.value}>
            <input type="radio" id={id} name={question.key} value={o.value} checked={value === o.value}
              onChange={() => onChange(o.value)} />
            <label htmlFor={id}>
              <strong>{o.label}</strong>
              {o.hint && <small>{o.hint}</small>}
            </label>
          </div>
        );
      })}
    </div>
  </fieldset>
);

// Four questions, one at a time; the answers end up in the address so the
// results can be shared and the back button works.
const FindPhonePage = () => {
  const { products } = useCatalog();
  const [params, setParams] = useSearchParams();
  const done = Object.fromEntries(QUESTIONS.map((q) => [q.key, params.get(q.key) || ""]));
  const [answers, setAnswers] = useState(done);
  const [step, setStep] = useState(0);

  if (products === null) return <Loader />;

  if (isComplete(done)) {
    const restart = () => {
      setAnswers(Object.fromEntries(QUESTIONS.map((q) => [q.key, ""])));
      setStep(0);
      setParams({});
    };
    return <QuizResults products={products} answers={done} onRestart={restart} />;
  }

  const question = QUESTIONS[step];
  const options = question.key === "brand" ? brandOptions(products) : question.options;
  const last = step === QUESTIONS.length - 1;
  const next = (e) => {
    e.preventDefault();
    if (last) setParams(answers);
    else setStep(step + 1);
  };

  return (
    <div className="quiz">
      <MetaData title="Find my phone" />
      <h1 className="h4 mb-3">Find my phone</h1>
      <p className="quiz-progress" aria-live="polite">
        Question {step + 1} of {QUESTIONS.length}
      </p>
      <form onSubmit={next}>
        <Question question={question} options={options} value={answers[question.key]}
          onChange={(v) => setAnswers({ ...answers, [question.key]: v })} />
        <div className="quiz-nav">
          {step > 0 ? (
            <button type="button" className="btn btn-outline-secondary" onClick={() => setStep(step - 1)}>
              Back
            </button>
          ) : (
            <Link to="/" className="btn btn-link">Cancel</Link>
          )}
          <button type="submit" className="btn btn-primary" disabled={!answers[question.key]}>
            {last ? "Show my matches" : "Next"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default FindPhonePage;
