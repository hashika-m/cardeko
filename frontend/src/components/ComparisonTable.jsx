import { motion } from 'framer-motion';

export default function ComparisonTable({ data, onClose }) {
  if (!data) return null;

  const { vehicles, comparison, summary } = data;
  const vehicleKeys = vehicles.map((v) => `${v.maker}_${v.model}`);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-strong rounded-2xl p-6 mt-6"
    >
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-white">Vehicle Comparison</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-white text-sm">✕ Close</button>
      </div>

      <p className="text-sm text-slate-300 mb-4">{summary}</p>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10">
              <th className="text-left py-3 pr-4 text-slate-400 font-medium">Category</th>
              {vehicles.map((v) => (
                <th key={v.id} className="text-left py-3 px-3 text-white font-semibold min-w-[140px]">
                  {v.maker} {v.model}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparison.map((row) => (
              <tr key={row.category} className="border-b border-white/5">
                <td className="py-3 pr-4 text-slate-400 capitalize font-medium">{row.category}</td>
                {vehicleKeys.map((key) => {
                  const cell = row[key];
                  if (!cell) return <td key={key} className="py-3 px-3">—</td>;
                  return (
                    <td
                      key={key}
                      className={`py-3 px-3 ${cell.winner ? 'text-green-400 font-semibold' : 'text-slate-300'}`}
                    >
                      {cell.winner && <span className="mr-1">🏆</span>}
                      <span className="block">{cell.display}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
