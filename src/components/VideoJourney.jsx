import "./VideoJourney.css";

const formatTime = seconds => {
  const value = Math.floor(Math.max(0, Number(seconds) || 0));
  return Math.floor(value / 60) + ":" + String(value % 60).padStart(2, "0");
};

function Platform({ x, y, number, active, answered }) {
  const highlighted = active || answered;
  return <g transform={"translate(" + x + " " + y + ")"}>
    <g className={active ? "video-journey-reveal" : undefined}>
      <path d="M-38 0 0 17 38 0V12L0 29 -38 12Z" fill={highlighted ? "#ff9a59" : "#edc5a9"} />
      <path d="M0 17 38 0V12L0 29Z" fill={highlighted ? "#e47a36" : "#dca988"} />
      <path d="M-38 0 0-17 38 0 0 17Z" fill={highlighted ? "#ffd09e" : "#fff0dd"} />
      {number != null && <text y={-1} textAnchor="middle" dominantBaseline="middle" fill="#6e3019" fontSize="15" fontWeight="700">{number}</text>}
    </g>
  </g>;
}

export default function VideoJourney({ position, duration, watchPercent, questions = [], activeQuestionId, stats }) {
  const percent = Math.min(100, Math.max(0, Number(watchPercent) || 0));
  const ordered = [...questions].sort((a, b) => a.timestampMs - b.timestampMs);
  const revealed = ordered.flatMap((question, index) => {
    const active = activeQuestionId != null && String(question.questionId) === String(activeQuestionId);
    return active || question.answered ? [{ question, index, active }] : [];
  });
  const activeStage = revealed.find(stage => stage.active);
  const correct = ordered.filter(question => question.answered && question.isCorrect).length;
  const anchors = [0, ...ordered.map(question => question.timestampMs / 1000), Math.max(duration || 0, (ordered.at(-1)?.timestampMs || 0) / 1000)];
  const divisions = anchors.length - 1;
  const width = Math.max(560, 100 + divisions * 84);
  const point = index => ({ x: 49 + index * (width - 98) / divisions, y: 121 - index * 67 / divisions });

  // The map spaces checkpoints evenly, while the arrow follows the actual time between them.
  const time = Math.min(Math.max(0, position || 0), anchors[divisions]);
  let leg = 0;
  while (leg < divisions - 1 && time >= anchors[leg + 1]) leg++;
  const interval = anchors[leg + 1] - anchors[leg];
  const arrow = point(leg + (interval > 0 ? (time - anchors[leg]) / interval : 0));
  const start = point(0), finish = point(divisions);
  const reachedAt = stats ? formatTime(stats.position) : "—";
  const rows = [
    ["ผู้เรียนในคอร์สที่เริ่มดูคลิปนี้", stats ? stats.startedCount + " คน" : "—"],
    [stats ? "ดูถึง " + reachedAt + " แล้ว" : "ผู้เรียนที่ดูถึงจุดนี้", stats ? stats.reachedCount + " คน" : "—"],
    ["คุณตอบถูก", correct + " ข้อ"],
  ];

  return <section className="min-w-0 space-y-4 px-3 pb-4 pt-3 sm:px-5" aria-label="เส้นทางศรเสริม">
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <strong className="text-sm text-orange-900">ดูแล้ว {Math.round(percent)}%</strong>
      <span className="text-sm tabular-nums text-neutral-700">{formatTime(position)} / {formatTime(duration)}</span>
    </div>
    <div className="h-2 overflow-hidden rounded-full bg-orange-100" role="progressbar" aria-label="ความคืบหน้าที่บันทึกแล้ว" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)}>
      <div className="h-full rounded-full bg-orange-600" style={{ width: percent + "%" }} />
    </div>
    <div className="overflow-hidden rounded-2xl border border-orange-200 bg-white">
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3">
        <h3 className="font-bold text-neutral-900">เส้นทางลูกศร</h3>
        <span className="text-xs text-neutral-700">{activeStage ? "ถึงด่าน " + (activeStage.index + 1) : percent === 100 ? "ถึงปลายทาง" : "ระหว่างเดินทาง"}</span>
      </div>
      <div className="border-t border-orange-100 bg-gradient-to-b from-orange-50 to-[#fff0df] px-3 pb-3">
        <svg className="mx-auto block h-auto w-full max-w-2xl" viewBox={"0 0 " + width + " 157"} aria-hidden="true">
          <path d={"M" + start.x + " " + start.y + " L" + finish.x + " " + finish.y} stroke="#e8c3a9" strokeWidth="7" strokeLinecap="round" />
          <path d={"M" + start.x + " " + start.y + " L" + arrow.x + " " + arrow.y} stroke="#ee571c" strokeWidth="7" strokeLinecap="round" />
          <Platform {...start} />
          {revealed.map(({ question, index, active }) => <Platform key={question.questionId} {...point(index + 1)} number={index + 1} active={active} answered={question.answered} />)}
          <Platform {...finish} answered={percent === 100} />
          <g transform={"translate(" + arrow.x + " " + (arrow.y - 27) + ") scale(1.5)"}>
            <path d="M-17 4 3-4 -3-9 17-13 14 4 8 0 -11 9Z" fill="#a0350e" transform="translate(0 5)" />
            <path d="M-17 4 3-4 -3-9 17-13 14 4 8 0 -11 9Z" fill="#ff601a" />
            <path d="M3-4 -3-9 17-13 10-7Z" fill="#ffac68" />
          </g>
        </svg>
        {revealed.length > 0 && <ol className="flex flex-wrap gap-2" aria-label="เวลาของด่านควิซ">
          {revealed.map(({ question, index, active }) => <li key={question.questionId} className={"min-w-[5rem] flex-1 rounded-lg border px-2 py-2 text-center text-xs " + (active ? "video-journey-reveal " : "") + (question.answered ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-orange-200 bg-white text-neutral-800")}>
            <strong className="block">ด่าน {index + 1}{question.answered ? " · ตอบแล้ว" : " · ถึงด่านแล้ว"}</strong>
            <span className="tabular-nums">{formatTime(question.timestampMs / 1000)}</span>
          </li>)}
        </ol>}
      </div>
    </div>
    <section className="rounded-2xl border border-orange-200 bg-white px-4 py-3">
      <h3 className="pb-2 font-bold text-neutral-900">เพื่อนร่วมคอร์ส</h3>
      <dl>
        {rows.map(([label, value]) => <div key={label} className="flex items-center justify-between gap-3 border-t border-orange-100 py-2.5">
          <dt className="text-sm text-neutral-800">{label}</dt>
          <dd className="shrink-0 text-lg font-bold text-orange-900 sm:text-xl">{value}</dd>
        </div>)}
      </dl>
    </section>
  </section>;
}