import { useState } from "react";

import {
  FiAlertTriangle,
  FiCpu,
  FiLoader,
  FiRefreshCw,
  FiSend,
} from "react-icons/fi";

import {
  generateFinancialInsight,
} from "../../features/ai/aiService";

const AIFinancialAssistant = ({
  financialData,
}) => {
  const [question, setQuestion] =
    useState("");

  const [answer, setAnswer] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  /* ============================================================
     ASK AI
  ============================================================ */

  const handleGenerate = async () => {
    if (!financialData) {
      setError(
        "Financial data is not available."
      );
      return;
    }

    if (!question.trim()) {
      setError(
        "Please enter a question."
      );
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result =
        await generateFinancialInsight({
          financialData,
          question:
            question.trim(),
        });

      const output =
        result?.output?.trim() || "";

      setAnswer(output);

      if (!output) {
        setError(
          "AI returned an empty response."
        );
      }
    } catch (err) {
      console.error(
        "AI insight error:",
        err
      );

      setAnswer("");

      setError(
        err?.response?.data
          ?.message ||
          err?.message ||
          "Unable to generate AI insights."
      );
    } finally {
      setLoading(false);
    }
  };

  /* ============================================================
     QUICK QUESTIONS
  ============================================================ */

  const quickQuestions = [
    "Where am I overspending?",
    "How can I improve my savings?",
    "What should I focus on this month?",
  ];

  const handleQuickQuestion = (
    value
  ) => {
    setQuestion(value);
    setError("");
  };

  /* ============================================================
     CLEAR
  ============================================================ */

  const handleClear = () => {
    setQuestion("");
    setAnswer("");
    setError("");
  };

  return (
    <section className="rounded-2xl border border-emerald-900/40 bg-slate-900/60">

      {/* ========================================================
          HEADER
      ======================================================== */}

      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-950/60 text-emerald-400">
            <FiCpu />
          </div>

          <div>
            <h2 className="font-semibold text-white">
              WealthTrack AI
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Ask questions about your financial data.
            </p>
          </div>

        </div>

        {(answer ||
          error ||
          question) && (
          <button
            type="button"
            onClick={
              handleClear
            }
            disabled={loading}
            title="Clear"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FiRefreshCw />
          </button>
        )}

      </div>

      {/* ========================================================
          CONTENT
      ======================================================== */}

      <div className="p-5">

        {/* QUESTION */}

        <div className="flex flex-col gap-3 sm:flex-row">

          <input
            type="text"
            value={question}
            onChange={(event) =>
              setQuestion(
                event.target.value
              )
            }
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !loading
              ) {
                handleGenerate();
              }
            }}
            placeholder="Ask: Where am I overspending?"
            disabled={loading}
            className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
          />

          <button
            type="button"
            onClick={
              handleGenerate
            }
            disabled={
              loading ||
              !question.trim()
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <FiLoader className="animate-spin" />
                Thinking...
              </>
            ) : (
              <>
                <FiSend />
                Ask AI
              </>
            )}
          </button>

        </div>

        {/* ======================================================
            QUICK QUESTIONS
        ====================================================== */}

        <div className="mt-3 flex flex-wrap gap-2">

          {quickQuestions.map(
            (item) => (
              <button
                key={item}
                type="button"
                onClick={() =>
                  handleQuickQuestion(
                    item
                  )
                }
                disabled={loading}
                className="rounded-full border border-slate-700 bg-slate-800/60 px-3 py-1.5 text-xs text-slate-400 transition hover:border-emerald-800 hover:bg-emerald-950/30 hover:text-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {item}
              </button>
            )
          )}

        </div>

        {/* ======================================================
            ERROR
        ====================================================== */}

        {error && (
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-900/50 bg-red-950/20 px-4 py-3 text-sm leading-5 text-red-300">

            <FiAlertTriangle className="mt-0.5 shrink-0" />

            <span>
              {error}
            </span>

          </div>
        )}

        {/* ======================================================
            ANSWER
        ====================================================== */}

        {answer && (
          <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/50 p-5">

            <div className="flex items-center gap-2">

              <FiCpu className="text-emerald-400" />

              <p className="text-sm font-semibold text-white">
                WealthTrack AI Analysis
              </p>

            </div>

            <div className="mt-4 max-h-[60vh] overflow-y-auto whitespace-pre-wrap break-words pr-2 text-sm leading-7 text-slate-300">
              {answer}
            </div>

            <div className="mt-5 border-t border-slate-800 pt-4">

              <p className="text-[11px] leading-5 text-slate-600">
                AI-generated analysis is based on the financial data supplied by WealthTrack. It should be treated as general information, not financial advice.
              </p>

            </div>

          </div>
        )}

        {/* ======================================================
            EMPTY STATE
        ====================================================== */}

        {!answer &&
          !error &&
          !loading && (
            <div className="mt-5 rounded-xl border border-dashed border-slate-800 bg-slate-950/30 px-5 py-6 text-center">

              <FiCpu className="mx-auto text-xl text-slate-700" />

              <p className="mt-3 text-sm font-medium text-slate-400">
                Ask WealthTrack AI about your finances
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-600">
                Try asking about spending, savings, budgets, or what you should focus on next.
              </p>

            </div>
          )}

      </div>

    </section>
  );
};

export default AIFinancialAssistant;
