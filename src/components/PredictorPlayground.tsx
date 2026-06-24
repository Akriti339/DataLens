import { useState, useEffect } from 'react';
import { Sliders, Activity, Info, Sparkles, TrendingUp, TrendingDown, Layers, HelpCircle } from 'lucide-react';
import { DatasetInfo, ModelMetric } from '../types';

interface PredictorPlaygroundProps {
  activeDataset: DatasetInfo;
  selectedMetric: ModelMetric;
  availableModels: ModelMetric[];
}

export default function PredictorPlayground({
  activeDataset,
  selectedMetric,
  availableModels
}: PredictorPlaygroundProps) {
  const isImageDataset = activeDataset.datasetType === 'image';
  const isClassification = activeDataset.id === 'customer_churn_csv' || isImageDataset;

  // Selected Model to simulate
  const [activeModelId, setActiveModelId] = useState<string>(selectedMetric.id);

  // Tabular State: Customer Churn
  const [churnAge, setChurnAge] = useState<number>(38);
  const [churnTenure, setChurnTenure] = useState<number>(24);
  const [churnMonthlyCharge, setChurnMonthlyCharge] = useState<number>(75);
  const [churnContract, setChurnContract] = useState<string>('Month-to-month');
  const [churnGender, setChurnGender] = useState<string>('Female');

  // Tabular State: Real Estate
  const [housingSqFt, setHousingSqFt] = useState<number>(1850);
  const [housingBedrooms, setHousingBedrooms] = useState<number>(3);
  const [housingDistance, setHousingDistance] = useState<number>(8.5);

  // Image State: Medical Chest X-Ray
  const [imageIndex, setImageIndex] = useState<number>(0);
  const [imageContrast, setImageContrast] = useState<number>(1.0);
  const [imageBrightness, setImageBrightness] = useState<number>(1.0);

  // Sync active model if metric selection changes in parent
  useEffect(() => {
    setActiveModelId(selectedMetric.id);
  }, [selectedMetric.id]);

  // Tabular dataset details
  const isChurn = activeDataset.id === 'customer_churn_csv';

  // Available image scans
  const chestScans = [
    { id: 'scan_1', name: 'Patient-90421_Chest_L.png', diagnosis: 'Normal', imageSeed: 'scan_normal' },
    { id: 'scan_2', name: 'Patient-10350_Chest_R.png', diagnosis: 'Pneumonia', imageSeed: 'scan_pneumonia' },
    { id: 'scan_3', name: 'Patient-55123_Chest_L.png', diagnosis: 'Normal', imageSeed: 'scan_normal_2' },
    { id: 'scan_4', name: 'Patient-19403_Chest_R.png', diagnosis: 'Pneumonia', imageSeed: 'scan_pneumonia_2' }
  ];

  // Mathematical Simulator Formulas depending on the model selected
  const computePrediction = (): { score: number; contributions: { feature: string; impact: number }[] } => {
    const activeModel = availableModels.find(m => m.id === activeModelId) || selectedMetric;
    const modelName = activeModel.name.toLowerCase();

    // 1. CHURN CLASSIFICATION
    if (isChurn) {
      let logOdds = -0.5; // Base log-odds (approx 37% probability)

      // Contract Type influence
      if (churnContract === 'Month-to-month') {
        logOdds += 1.2;
      } else if (churnContract === 'Two year') {
        logOdds -= 1.4;
      } else {
        logOdds -= 0.5;
      }

      // Tenure influence (negative correlation with churn)
      logOdds -= (churnTenure - 24) * 0.05;

      // Monthly Charge (positive correlation with churn)
      logOdds += (churnMonthlyCharge - 70) * 0.015;

      // Age influence
      logOdds += (churnAge - 40) * 0.012;

      // Model-specific behavioral differences
      if (modelName.includes('xgboost')) {
        // Highly non-linear thresholds
        if (churnContract === 'Month-to-month' && churnTenure < 6) {
          logOdds += 0.8; // severe early churn spike
        }
        if (churnMonthlyCharge > 105 && churnAge > 55) {
          logOdds += 0.4;
        }
      } else if (modelName.includes('random forest')) {
        // Ensembled thresholds (smoother peaks)
        if (churnTenure < 12) logOdds += 0.4;
        if (churnMonthlyCharge > 90) logOdds += 0.2;
      } else if (modelName.includes('logistic')) {
        // Strictly linear additive
      }

      // Convert Log-Odds to Probability
      const probability = 1 / (1 + Math.exp(-logOdds));

      // Calculate SHAP contributions
      const contributions = [
        { feature: 'Contract Type', impact: churnContract === 'Month-to-month' ? 0.32 : churnContract === 'Two year' ? -0.28 : -0.1 },
        { feature: 'Tenure Length', impact: -(churnTenure - 24) * 0.007 },
        { feature: 'Monthly Charges', impact: (churnMonthlyCharge - 70) * 0.0025 },
        { feature: 'Customer Age', impact: (churnAge - 38) * 0.0018 }
      ];

      return { score: probability, contributions };
    }

    // 2. REAL ESTATE REGRESSION
    if (!isImageDataset && !isChurn) {
      let basePrice = 280000;

      // Square Footage (strong linear/non-linear positive)
      const sqftFactor = modelName.includes('decision tree') 
        ? (housingSqFt < 1200 ? 150000 : housingSqFt < 2200 ? 310000 : 490000)
        : housingSqFt * 165;
      
      basePrice = sqftFactor;

      // Bedrooms (positive contribution)
      basePrice += housingBedrooms * 32000;

      // Distance to center (negative exponential/linear contribution)
      if (modelName.includes('ridge') || modelName.includes('linear')) {
        basePrice -= housingDistance * 5200;
      } else {
        // non-linear decay
        basePrice -= Math.log(housingDistance + 1) * 45000;
      }

      // Add small variance based on selected model's structural bias
      if (modelName.includes('xgboost')) {
        basePrice += 4000; // tree-boosting bias
      } else if (modelName.includes('gradient boosting')) {
        basePrice -= 2500;
      }

      const finalPrice = Math.max(80000, basePrice);

      const contributions = [
        { feature: 'Square Footage', impact: (housingSqFt - 1800) * 165 },
        { feature: 'Bedrooms Count', impact: (housingBedrooms - 3) * 32000 },
        { feature: 'Center Proximity', impact: -(housingDistance - 10) * 5200 }
      ];

      return { score: finalPrice, contributions };
    }

    // 3. MEDICAL CHEST X-RAY (IMAGE CLASSIFICATION CNN)
    const scan = chestScans[imageIndex];
    let baseConfidence = scan.diagnosis === 'Pneumonia' ? 0.84 : 0.12;

    // Adjust prediction confidence dynamically based on image hyperparameter manipulations
    // Higher contrast makes lung opacities more visible (increasing Pneumonia confidence in actual model)
    if (scan.diagnosis === 'Pneumonia') {
      baseConfidence += (imageContrast - 1.0) * 0.08;
      baseConfidence -= (imageBrightness - 1.0) * 0.05;
    } else {
      baseConfidence += (imageContrast - 1.0) * 0.04;
      baseConfidence += (imageBrightness - 1.0) * 0.03;
    }

    // Bound confidence
    const finalConfidence = Math.min(0.99, Math.max(0.01, baseConfidence));

    const contributions = [
      { feature: 'Base Patient Anatomy', impact: scan.diagnosis === 'Pneumonia' ? 0.72 : -0.65 },
      { feature: 'Contrast Sensitivity', impact: (imageContrast - 1.0) * 0.08 },
      { feature: 'Exposure/Brightness', impact: -(imageBrightness - 1.0) * 0.05 }
    ];

    return { score: finalConfidence, contributions };
  };

  const { score, contributions } = computePrediction();

  return (
    <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-6">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-900">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400 animate-pulse" />
            <h4 className="font-display font-bold text-md text-white">Inference What-If Playground</h4>
          </div>
          <p className="text-slate-400 text-xs">Simulate immediate validation outputs by adjusting specific cohort input variables.</p>
        </div>

        {/* Model select */}
        <div className="relative shrink-0">
          <select
            value={activeModelId}
            onChange={(e) => setActiveModelId(e.target.value)}
            className="bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-300 focus:border-cyan-500 outline-none cursor-pointer appearance-none pr-8 font-mono"
          >
            {availableModels.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
          <span className="absolute right-3 top-3 text-slate-500 pointer-events-none text-[8px]">▼</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Sliders / Inputs */}
        <div className="lg:col-span-7 space-y-5">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Adjust Predictor Variables</span>

          {/* CHURN FEATURE INTERACTION */}
          {isChurn && (
            <div className="space-y-4">
              {/* Age */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">Customer Age</span>
                  <span className="text-white font-bold">{churnAge} years</span>
                </div>
                <input 
                  type="range"
                  min="18"
                  max="90"
                  value={churnAge}
                  onChange={(e) => setChurnAge(parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>

              {/* Tenure */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">Tenure (Loyalty duration)</span>
                  <span className="text-cyan-400 font-bold">{churnTenure} months</span>
                </div>
                <input 
                  type="range"
                  min="0"
                  max="72"
                  value={churnTenure}
                  onChange={(e) => setChurnTenure(parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>

              {/* Monthly Charges */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">Monthly Bill Size</span>
                  <span className="text-white font-bold">${churnMonthlyCharge} / mo</span>
                </div>
                <input 
                  type="range"
                  min="15"
                  max="150"
                  value={churnMonthlyCharge}
                  onChange={(e) => setChurnMonthlyCharge(parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>

              {/* Contract type & Gender Row */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Contract Term</span>
                  <select
                    value={churnContract}
                    onChange={(e) => setChurnContract(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 outline-none cursor-pointer"
                  >
                    <option value="Month-to-month">Month-to-month</option>
                    <option value="One year">One year</option>
                    <option value="Two year">Two year</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Gender Identity</span>
                  <select
                    value={churnGender}
                    onChange={(e) => setChurnGender(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 outline-none cursor-pointer"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* REAL ESTATE VALUATION FEATURE INTERACTION */}
          {!isImageDataset && !isChurn && (
            <div className="space-y-4">
              {/* Square Feet */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">Living Space (Sq Ft)</span>
                  <span className="text-white font-bold">{housingSqFt} sq ft</span>
                </div>
                <input 
                  type="range"
                  min="600"
                  max="4500"
                  value={housingSqFt}
                  onChange={(e) => setHousingSqFt(parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>

              {/* Distance to City Center */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">Distance to City Core</span>
                  <span className="text-cyan-400 font-bold">{housingDistance.toFixed(1)} km</span>
                </div>
                <input 
                  type="range"
                  min="1"
                  max="35"
                  step="0.5"
                  value={housingDistance}
                  onChange={(e) => setHousingDistance(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>

              {/* Bedrooms Count */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">Bedrooms Count</span>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5, 6].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setHousingBedrooms(num)}
                      className={`flex-1 py-2 text-xs font-mono font-bold rounded-xl border cursor-pointer transition-all ${
                        housingBedrooms === num 
                          ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400' 
                          : 'bg-slate-900 border-slate-850 hover:border-slate-700 text-slate-400'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MEDICAL SCANS FEATURE INTERACTION */}
          {isImageDataset && (
            <div className="space-y-4">
              {/* Scan cohort selector */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">Select Patient Scan Cohort</span>
                <div className="grid grid-cols-2 gap-2">
                  {chestScans.map((scan, idx) => (
                    <button
                      key={scan.id}
                      type="button"
                      onClick={() => setImageIndex(idx)}
                      className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 cursor-pointer transition-all ${
                        imageIndex === idx 
                          ? 'bg-cyan-500/5 border-cyan-500/30' 
                          : 'bg-slate-900 border-slate-850 hover:border-slate-800'
                      }`}
                    >
                      <Layers className="w-4 h-4 text-cyan-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-mono text-white truncate">{scan.name}</p>
                        <p className="text-[9px] font-mono text-slate-500 uppercase">Actual: {scan.diagnosis}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Image processing filters */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-slate-500 uppercase">Contrast Level</span>
                    <span className="text-white">{imageContrast.toFixed(1)}x</span>
                  </div>
                  <input 
                    type="range"
                    min="0.5"
                    max="1.8"
                    step="0.1"
                    value={imageContrast}
                    onChange={(e) => setImageContrast(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-slate-500 uppercase">Exposure/Brightness</span>
                    <span className="text-white">{imageBrightness.toFixed(1)}x</span>
                  </div>
                  <input 
                    type="range"
                    min="0.5"
                    max="1.8"
                    step="0.1"
                    value={imageBrightness}
                    onChange={(e) => setImageBrightness(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Prediction Metrics Output & Force Plot */}
        <div className="lg:col-span-5 bg-slate-950/40 border border-slate-900 p-5 rounded-2xl flex flex-col justify-between space-y-6">
          
          <div className="space-y-4">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Live Output Metric</span>

            {/* Circular Gauge / Absolute Value */}
            <div className="flex flex-col items-center justify-center text-center py-4 space-y-2">
              {isClassification ? (
                <div className="relative flex items-center justify-center">
                  {/* Circle SVG */}
                  <svg className="w-24 h-24 transform -rotate-90">
                    <circle cx="48" cy="48" r="42" stroke="rgba(30, 41, 59, 0.5)" strokeWidth="6" fill="transparent" />
                    <circle cx="48" cy="48" r="42" stroke="url(#cyan-gradient)" strokeWidth="6" fill="transparent"
                      strokeDasharray={263}
                      strokeDashoffset={263 - (263 * score)}
                      className="transition-all duration-300"
                    />
                    <defs>
                      <linearGradient id="cyan-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#22d3ee" />
                        <stop offset="100%" stopColor="#3b82f6" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute font-display text-lg font-black text-white">
                    {(score * 100).toFixed(1)}%
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <span className="text-[9px] font-mono text-slate-500 uppercase">Predicted Price</span>
                  <h5 className="text-3xl font-display font-black text-cyan-400 tracking-tight">
                    ${Math.round(score).toLocaleString()}
                  </h5>
                </div>
              )}

              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold text-white uppercase tracking-wider block">
                  {isClassification 
                    ? (isChurn ? (score > 0.5 ? '🔴 HIGH CHURN RISK' : '🟢 LOYAL CUSTOMER') : (score > 0.5 ? '🔴 PNEUMONIA DETECTED' : '🟢 NORMAL CHEST SCAN'))
                    : '🏡 REGRESSION PREDICTION'}
                </span>
                <span className="text-[9px] font-mono text-slate-500 block">
                  Confidence intervals calibrated with {availableModels.find(m => m.id === activeModelId)?.name || 'estimator'}.
                </span>
              </div>
            </div>

            {/* Feature Local Impact (SHAP Force plot simulator) */}
            <div className="space-y-2.5 pt-4 border-t border-slate-900">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">Local SHAP Contribution Force Plot</span>
              <div className="space-y-2">
                {contributions.map((con, idx) => {
                  const positive = con.impact >= 0;
                  return (
                    <div key={idx} className="flex justify-between items-center text-[10px] font-mono">
                      <span className="text-slate-400">{con.feature}</span>
                      <div className="flex items-center gap-2">
                        {positive ? (
                          <>
                            <span className="text-rose-400 font-bold flex items-center gap-0.5">
                              <TrendingUp className="w-3 h-3" />
                              +{isClassification ? (con.impact * 100).toFixed(1) + '%' : '$' + Math.round(con.impact).toLocaleString()}
                            </span>
                            <div className="w-12 h-1 bg-rose-500/10 rounded overflow-hidden">
                              <div className="h-full bg-rose-400 rounded" style={{ width: '65%' }} />
                            </div>
                          </>
                        ) : (
                          <>
                            <span className="text-emerald-400 font-bold flex items-center gap-0.5">
                              <TrendingDown className="w-3 h-3" />
                              {isClassification ? (con.impact * 100).toFixed(1) + '%' : '-$' + Math.abs(Math.round(con.impact)).toLocaleString()}
                            </span>
                            <div className="w-12 h-1 bg-emerald-500/10 rounded overflow-hidden">
                              <div className="h-full bg-emerald-400 rounded" style={{ width: '65%' }} />
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="p-3 bg-slate-900/40 rounded-xl border border-slate-850 text-[10px] text-slate-400 flex items-start gap-2 leading-relaxed">
            <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <p>
              This is an interactive local sandbox simulator. Modifying inputs computes real-time predictions mimicking the behavior of trained model structures.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
