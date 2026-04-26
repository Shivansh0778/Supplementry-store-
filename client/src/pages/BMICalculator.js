import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import styles from './BMICalculator.module.css';

// BMI calculation helpers
function calcBMI(weight, height) {
  if (!weight || !height) return null;
  return weight / (height * height);
}

function getBMICategory(bmi) {
  if (bmi < 18.5) return { label: 'Underweight', key: 'underweight', icon: '🔵', color: 'var(--blue)' };
  if (bmi < 25) return { label: 'Normal Weight', key: 'normal', icon: '🟢', color: 'var(--green)' };
  if (bmi < 30) return { label: 'Overweight', key: 'overweight', icon: '🟡', color: 'var(--yellow)' };
  return { label: 'Obese', key: 'obese', icon: '🔴', color: 'var(--accent)' };
}

function getIdealWeightRange(heightM) {
  return {
    min: (18.5 * heightM * heightM).toFixed(1),
    max: (24.9 * heightM * heightM).toFixed(1),
  };
}

function getTips(category) {
  switch (category) {
    case 'underweight':
      return [
        'Increase calorie intake with nutrient-dense foods',
        'Add strength training to build lean muscle mass',
        'Consider a mass gainer supplement for extra calories',
        'Eat smaller, frequent meals throughout the day',
      ];
    case 'normal':
      return [
        'Maintain your balanced diet and exercise routine',
        'Focus on progressive overload in your workouts',
        'Ensure adequate protein intake (1.6-2.2g per kg bodyweight)',
        'Stay hydrated and prioritize quality sleep',
      ];
    case 'overweight':
      return [
        'Create a moderate calorie deficit (300-500 cal/day)',
        'Increase protein intake to preserve muscle during weight loss',
        'Incorporate both cardio and resistance training',
        'Track your meals and monitor portion sizes',
      ];
    case 'obese':
      return [
        'Consult a healthcare professional for personalized advice',
        'Start with low-impact exercises like walking or swimming',
        'Focus on whole foods and reduce processed food intake',
        'Set realistic, gradual weight loss goals (0.5-1 kg/week)',
      ];
    default:
      return [];
  }
}

function getSupplements(category) {
  switch (category) {
    case 'underweight':
      return [
        { name: 'Mass Gainer', cat: 'protein', icon: '🥤' },
        { name: 'Whey Protein', cat: 'protein', icon: '🥛' },
        { name: 'Creatine', cat: 'creatine', icon: '💪' },
        { name: 'Multivitamin', cat: 'vitamins', icon: '💊' },
      ];
    case 'normal':
      return [
        { name: 'Whey Protein', cat: 'protein', icon: '🥛' },
        { name: 'Pre-Workout', cat: 'pre-workout', icon: '⚡' },
        { name: 'BCAA', cat: 'amino-acids', icon: '🔬' },
        { name: 'Creatine', cat: 'creatine', icon: '💪' },
      ];
    case 'overweight':
      return [
        { name: 'Whey Protein', cat: 'protein', icon: '🥛' },
        { name: 'Fat Burner', cat: 'fat-burner', icon: '🔥' },
        { name: 'BCAA', cat: 'amino-acids', icon: '🔬' },
        { name: 'Omega-3', cat: 'vitamins', icon: '💊' },
      ];
    case 'obese':
      return [
        { name: 'Fat Burner', cat: 'fat-burner', icon: '🔥' },
        { name: 'Whey Protein', cat: 'protein', icon: '🥛' },
        { name: 'Multivitamin', cat: 'vitamins', icon: '💊' },
        { name: 'Omega-3', cat: 'vitamins', icon: '🐟' },
      ];
    default:
      return [];
  }
}

// SVG Gauge component
function GaugeChart({ bmi, category }) {
  const clampedBmi = Math.min(Math.max(bmi, 10), 45);
  // Map BMI 10-45 to 0-180 degrees
  const angle = ((clampedBmi - 10) / 35) * 180;
  const rad = (angle * Math.PI) / 180;
  const cx = 110, cy = 110, r = 90;
  // Needle endpoint
  const nx = cx - r * Math.cos(rad);
  const ny = cy - r * Math.sin(rad);

  return (
    <div className={styles.gauge}>
      <svg className={styles.gaugeBg} viewBox="0 0 220 130" xmlns="http://www.w3.org/2000/svg">
        {/* Background arcs */}
        <path d={describeArc(cx, cy, r, 180, 231)} stroke="var(--blue)" strokeWidth="12" fill="none" strokeLinecap="round" opacity="0.5" />
        <path d={describeArc(cx, cy, r, 233, 296)} stroke="var(--green)" strokeWidth="12" fill="none" strokeLinecap="round" opacity="0.5" />
        <path d={describeArc(cx, cy, r, 298, 334)} stroke="var(--yellow)" strokeWidth="12" fill="none" strokeLinecap="round" opacity="0.5" />
        <path d={describeArc(cx, cy, r, 336, 360)} stroke="var(--accent)" strokeWidth="12" fill="none" strokeLinecap="round" opacity="0.5" />
        {/* Needle */}
        <line x1={cx} y1={cy} x2={nx} y2={ny}
          stroke={category.color}
          strokeWidth="3"
          strokeLinecap="round"
          style={{ transition: 'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
        />
        {/* Center circle */}
        <circle cx={cx} cy={cy} r="6" fill={category.color} />
        <circle cx={cx} cy={cy} r="3" fill="var(--card)" />
      </svg>
    </div>
  );
}

// Helper to describe SVG arc
function polarToCartesian(cx, cy, r, angle) {
  const rad = ((angle - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}
function describeArc(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`;
}

export default function BMICalculator() {
  const [unit, setUnit] = useState('metric');
  const [gender, setGender] = useState('male');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [heightFt, setHeightFt] = useState('');
  const [heightIn, setHeightIn] = useState('');
  const [result, setResult] = useState(null);

  const handleCalculate = () => {
    let weightKg, heightM;

    if (unit === 'metric') {
      weightKg = parseFloat(weight);
      heightM = parseFloat(height) / 100; // cm to m
    } else {
      weightKg = parseFloat(weight) * 0.453592; // lbs to kg
      const totalInches = (parseFloat(heightFt) || 0) * 12 + (parseFloat(heightIn) || 0);
      heightM = totalInches * 0.0254; // inches to m
    }

    if (!weightKg || !heightM || weightKg <= 0 || heightM <= 0) return;

    const bmi = calcBMI(weightKg, heightM);
    const category = getBMICategory(bmi);
    const idealRange = getIdealWeightRange(heightM);

    setResult({
      bmi: bmi.toFixed(1),
      category,
      weightKg: weightKg.toFixed(1),
      heightM: heightM.toFixed(2),
      idealRange,
      tips: getTips(category.key),
      supplements: getSupplements(category.key),
    });
  };

  // BMI Scale marker position
  const scalePosition = useMemo(() => {
    if (!result) return 0;
    const bmi = parseFloat(result.bmi);
    // Map BMI 10-40 to percentage 0-100
    return Math.min(Math.max(((bmi - 10) / 30) * 100, 0), 100);
  }, [result]);

  return (
    <div className={styles.bmiPage}>
      <div className="container">
        {/* Header */}
        <div className={styles.header}>
          <span className="badge badge-accent" style={{ marginBottom: 12, display: 'inline-block' }}>
            Health Tool
          </span>
          <h1>
            BMI<br />
            <span className={styles.headerAccent}>CALCULATOR</span>
          </h1>
          <p className={styles.headerDesc}>
            Calculate your Body Mass Index and get personalized supplement recommendations 
            tailored to your fitness goals.
          </p>
        </div>

        {/* Main Grid */}
        <div className={styles.grid}>
          {/* Calculator */}
          <div className={styles.calcCard}>
            <h2 className={styles.calcCardTitle}>
              <span>⚖️</span> Enter Your Details
            </h2>
            <p className={styles.calcCardSub}>Fill in your measurements to calculate your BMI</p>

            {/* Unit Toggle */}
            <div className={styles.unitToggle}>
              <button
                className={`${styles.unitBtn} ${unit === 'metric' ? styles.unitBtnActive : ''}`}
                onClick={() => setUnit('metric')}
                id="bmi-unit-metric"
              >
                Metric (kg/cm)
              </button>
              <button
                className={`${styles.unitBtn} ${unit === 'imperial' ? styles.unitBtnActive : ''}`}
                onClick={() => setUnit('imperial')}
                id="bmi-unit-imperial"
              >
                Imperial (lbs/ft)
              </button>
            </div>

            {/* Gender */}
            <label className={styles.fieldLabel}>Gender</label>
            <div className={styles.genderRow}>
              <button
                className={`${styles.genderBtn} ${gender === 'male' ? styles.genderBtnActive : ''}`}
                onClick={() => setGender('male')}
                id="bmi-gender-male"
              >
                <span className={styles.genderIcon}>♂</span> Male
              </button>
              <button
                className={`${styles.genderBtn} ${gender === 'female' ? styles.genderBtnActive : ''}`}
                onClick={() => setGender('female')}
                id="bmi-gender-female"
              >
                <span className={styles.genderIcon}>♀</span> Female
              </button>
            </div>

            {/* Age */}
            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="bmi-age">Age</label>
              <input
                id="bmi-age"
                type="number"
                className={styles.fieldInput}
                placeholder="e.g. 25"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                min="10"
                max="120"
              />
            </div>

            {/* Weight */}
            <div className={styles.field}>
              <label className={styles.fieldLabel} htmlFor="bmi-weight">
                Weight {unit === 'metric' ? '(kg)' : '(lbs)'}
              </label>
              <input
                id="bmi-weight"
                type="number"
                className={styles.fieldInput}
                placeholder={unit === 'metric' ? 'e.g. 70' : 'e.g. 154'}
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                min="1"
              />
            </div>

            {/* Height */}
            {unit === 'metric' ? (
              <div className={styles.field}>
                <label className={styles.fieldLabel} htmlFor="bmi-height">Height (cm)</label>
                <input
                  id="bmi-height"
                  type="number"
                  className={styles.fieldInput}
                  placeholder="e.g. 175"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  min="1"
                />
              </div>
            ) : (
              <div className={styles.fieldRow}>
                <div className={styles.field}>
                  <label className={styles.fieldLabel} htmlFor="bmi-height-ft">Height (ft)</label>
                  <input
                    id="bmi-height-ft"
                    type="number"
                    className={styles.fieldInput}
                    placeholder="5"
                    value={heightFt}
                    onChange={(e) => setHeightFt(e.target.value)}
                    min="1"
                    max="8"
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.fieldLabel} htmlFor="bmi-height-in">Height (in)</label>
                  <input
                    id="bmi-height-in"
                    type="number"
                    className={styles.fieldInput}
                    placeholder="9"
                    value={heightIn}
                    onChange={(e) => setHeightIn(e.target.value)}
                    min="0"
                    max="11"
                  />
                </div>
              </div>
            )}

            {/* Calculate Button */}
            <button
              className={styles.calcBtn}
              onClick={handleCalculate}
              id="bmi-calculate-btn"
            >
              CALCULATE BMI →
            </button>
          </div>

          {/* Results or Placeholder */}
          {result ? (
            <div className={styles.resultCard} key={result.bmi}>
              {/* Gauge */}
              <div className={styles.gaugeContainer}>
                <GaugeChart bmi={parseFloat(result.bmi)} category={result.category} />
                <div className={styles.gaugeValue}>
                  <div className={styles.gaugeNumber} style={{ color: result.category.color }}>
                    {result.bmi}
                  </div>
                  <div className={styles.gaugeLabel}>BMI Score</div>
                </div>
                <div className={`${styles.categoryPill} ${styles[result.category.key]}`}>
                  {result.category.icon} {result.category.label}
                </div>
              </div>

              {/* Details */}
              <div className={styles.detailsGrid}>
                <div className={styles.detailItem}>
                  <div className={styles.detailValue}>{result.weightKg} kg</div>
                  <div className={styles.detailLabel}>Your Weight</div>
                </div>
                <div className={styles.detailItem}>
                  <div className={styles.detailValue}>{(result.heightM * 100).toFixed(0)} cm</div>
                  <div className={styles.detailLabel}>Your Height</div>
                </div>
                <div className={styles.detailItem}>
                  <div className={styles.detailValue}>{result.idealRange.min} kg</div>
                  <div className={styles.detailLabel}>Min Ideal</div>
                </div>
                <div className={styles.detailItem}>
                  <div className={styles.detailValue}>{result.idealRange.max} kg</div>
                  <div className={styles.detailLabel}>Max Ideal</div>
                </div>
              </div>

              {/* BMI Scale */}
              <div className={styles.bmiScale}>
                <div className={styles.scaleTitle}>BMI Scale</div>
                <div className={styles.scaleBar}>
                  <div className={styles.scaleSegment} style={{ width: '24.3%', background: 'var(--blue)' }} />
                  <div className={styles.scaleSegment} style={{ width: '21.7%', background: 'var(--green)' }} />
                  <div className={styles.scaleSegment} style={{ width: '16.7%', background: 'var(--yellow)' }} />
                  <div className={styles.scaleSegment} style={{ width: '37.3%', background: 'var(--accent)' }} />
                  <div className={styles.scaleMarker} style={{ left: `${scalePosition}%` }} />
                </div>
                <div className={styles.scaleLabels}>
                  <span>10</span>
                  <span>18.5</span>
                  <span>25</span>
                  <span>30</span>
                  <span>40</span>
                </div>
              </div>

              {/* Tips */}
              <div className={styles.tipBox}>
                <div className={styles.tipTitle}>
                  💡 Personalized Tips
                </div>
                <ul className={styles.tipList}>
                  {result.tips.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>

              {/* Supplement Recommendations */}
              <div className={styles.suppRec}>
                <div className={styles.suppRecTitle}>
                  ⚡ Recommended Supplements
                </div>
                <div className={styles.suppRecList}>
                  {result.supplements.map((s, i) => (
                    <Link
                      key={i}
                      to={`/shop?category=${s.cat}`}
                      className={styles.suppTag}
                    >
                      {s.icon} {s.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className={styles.placeholder}>
              <div className={styles.placeholderIcon}>📊</div>
              <h3 className={styles.placeholderTitle}>YOUR RESULTS</h3>
              <p className={styles.placeholderDesc}>
                Enter your details and click calculate to see your BMI score with personalized recommendations
              </p>
            </div>
          )}
        </div>

        {/* Info Cards */}
        <div className={styles.infoRow}>
          <div className={styles.infoCard}>
            <div className={styles.infoIcon}>📐</div>
            <h4>What is BMI?</h4>
            <p>
              Body Mass Index is a measure of body fat based on height and weight. 
              It's a quick screening tool used worldwide.
            </p>
          </div>
          <div className={styles.infoCard}>
            <div className={styles.infoIcon}>🎯</div>
            <h4>Ideal Range</h4>
            <p>
              A healthy BMI ranges from 18.5 to 24.9. Athletes may have higher BMI 
              due to muscle mass — use it as a guide, not a definitive measure.
            </p>
          </div>
          <div className={styles.infoCard}>
            <div className={styles.infoIcon}>🏋️</div>
            <h4>Beyond BMI</h4>
            <p>
              BMI doesn't differentiate between muscle and fat. Pair it with body fat 
              percentage and waist circumference for a complete picture.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
