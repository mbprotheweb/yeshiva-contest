import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ============================================
// CONFIGURATION & CONSTANTS
// ============================================

const DEFAULT_CONFIG = {
  contestStartDate: '2025-01-05', // Sunday
  weekDefinition: 'sunday-saturday',
  bonusKickInPercentage: 70,
  periods: [
    { id: 1, name: 'Period 1', startWeek: 1, endWeek: 2 },
    { id: 2, name: 'Period 2', startWeek: 3, endWeek: 4 },
    { id: 3, name: 'Period 3', startWeek: 5, endWeek: 6 },
  ],
};

const DEFAULT_SCORE_LEVELS = [
  { id: 'A', label: 'Excellent - מצוין', value: 10, color: '#22c55e' },
  { id: 'B', label: 'Very Good - טוב מאד', value: 8, color: '#84cc16' },
  { id: 'C', label: 'Good - טוב', value: 6, color: '#eab308' },
  { id: 'D', label: 'Needs Work - צריך שיפור', value: 4, color: '#f97316' },
  { id: 'E', label: 'Poor - חלש', value: 2, color: '#ef4444' },
];

const DEFAULT_SEIDERS = [
  { id: 'shachris', name: 'שחרית', nameEn: 'Shachris', objectives: ['time', 'behave'] },
  { id: 'shier-pre', name: 'שיעור הכנה', nameEn: 'Shier-Pre', objectives: ['time', 'behave', 'learn'] },
  { id: 'shier-1', name: 'שיעור א', nameEn: 'Shier 1', objectives: ['time', 'behave', 'learn'] },
  { id: 'chazara-1', name: 'חזרה א', nameEn: 'Chazara 1', objectives: ['time', 'behave', 'learn', 'farher'] },
  { id: 'mincha', name: 'מנחה', nameEn: 'Mincha', objectives: ['time', 'behave'] },
  { id: 'shier-2', name: 'שיעור ב', nameEn: 'Shier 2', objectives: ['time', 'behave', 'learn'] },
  { id: 'chazara-2', name: 'חזרה ב', nameEn: 'Chazara 2', objectives: ['time', 'behave', 'learn', 'farher'] },
  { id: 'shier-chumesh', name: 'שיעור חומש', nameEn: 'Shier-Chumesh', objectives: ['time', 'behave', 'learn'] },
  { id: 'mariv', name: 'מעריב', nameEn: 'Mariv', objectives: ['time', 'behave'] },
  { id: 'shier-3', name: 'שיעור ג', nameEn: 'Shier 3', objectives: ['time', 'behave', 'learn'] },
  { id: 'night-seder', name: 'סדר לילה', nameEn: 'Night Seder', objectives: ['time', 'behave', 'learn'] },
];

const DEFAULT_OBJECTIVES = [
  { id: 'time', name: 'זמן', nameEn: 'Time', allowedLevels: ['A', 'B', 'C'] },
  { id: 'behave', name: 'התנהגות', nameEn: 'Behave', allowedLevels: ['B', 'C', 'D'] },
  { id: 'learn', name: 'לימוד', nameEn: 'Learn', allowedLevels: ['A', 'B', 'C', 'D', 'E'] },
  { id: 'farher', name: 'פארהער', nameEn: 'Farher', allowedLevels: ['A', 'B', 'C', 'D'] },
];

const DEFAULT_DAILY_BONUS_TYPES = [
  { id: 'kabalah-sir', name: 'קבלת סיר', nameEn: 'Kabalah Sir', defaultValue: 5 },
  { id: 'kabalah-asei', name: 'קבלת עשה', nameEn: 'Kabalah Asei', defaultValue: 5 },
  { id: 'birchas-hatora', name: 'ברכת התורה', nameEn: 'Birchas Hatora', defaultValue: 3 },
  { id: 'mikva', name: 'מקוה', nameEn: 'Mikva', defaultValue: 3 },
  { id: 'bench', name: 'בענטשן', nameEn: 'Bench', defaultValue: 3 },
  { id: 'limud', name: 'לימוד עצמי', nameEn: 'Limud', defaultValue: 5 },
  { id: 'shma', name: 'קריאת שמע', nameEn: 'Shma', defaultValue: 3 },
  { id: 'zman-shina', name: 'זמן שינה', nameEn: 'Zman Shina', defaultValue: 4 },
];

const DEFAULT_WEEKLY_BONUS_TYPES = [
  { id: 'suda', name: 'סעודה', nameEn: 'Suda', defaultValue: 10 },
  { id: 'mavir-sedra', name: 'מעביר סדרה', nameEn: 'Mavir Sedra', defaultValue: 8 },
  { id: 'limud-shabbos', name: 'לימוד שבת', nameEn: 'Limud Shabbos', defaultValue: 10 },
  { id: 'zmiros', name: 'זמירות', nameEn: 'Zmiros', defaultValue: 5 },
  { id: 'dvar-torah', name: 'דבר תורה', nameEn: 'Dvar Torah', defaultValue: 8 },
];

const DEFAULT_GROUPS = [
  { id: 'aleph', name: 'קבוצה א׳', nameEn: 'Group Aleph' },
  { id: 'beis', name: 'קבוצה ב׳', nameEn: 'Group Beis' },
  { id: 'gimmel', name: 'קבוצה ג׳', nameEn: 'Group Gimmel' },
  { id: 'daled', name: 'קבוצה ד׳', nameEn: 'Group Daled' },
  { id: 'hey', name: 'קבוצה ה׳', nameEn: 'Group Hey' },
];

const DEFAULT_STUDENTS = [
  { id: 's1', name: 'מנחם מענדל', nameEn: 'Menachem Mendel', groupId: 'aleph', bonusKickInPct: 70 },
  { id: 's2', name: 'יוסף יצחק', nameEn: 'Yosef Yitzchak', groupId: 'aleph', bonusKickInPct: 70 },
  { id: 's3', name: 'שלום דובער', nameEn: 'Sholom Dov Ber', groupId: 'aleph', bonusKickInPct: 70 },
  { id: 's4', name: 'לוי יצחק', nameEn: 'Levi Yitzchak', groupId: 'beis', bonusKickInPct: 70 },
  { id: 's5', name: 'שניאור זלמן', nameEn: 'Shneur Zalman', groupId: 'beis', bonusKickInPct: 70 },
  { id: 's6', name: 'דובער', nameEn: 'Dov Ber', groupId: 'beis', bonusKickInPct: 70 },
  { id: 's7', name: 'שמואל', nameEn: 'Shmuel', groupId: 'gimmel', bonusKickInPct: 70 },
  { id: 's8', name: 'מרדכי', nameEn: 'Mordechai', groupId: 'gimmel', bonusKickInPct: 70 },
  { id: 's9', name: 'אברהם', nameEn: 'Avraham', groupId: 'gimmel', bonusKickInPct: 70 },
  { id: 's10', name: 'יעקב', nameEn: 'Yaakov', groupId: 'daled', bonusKickInPct: 70 },
  { id: 's11', name: 'משה', nameEn: 'Moshe', groupId: 'daled', bonusKickInPct: 70 },
  { id: 's12', name: 'אהרן', nameEn: 'Aharon', groupId: 'daled', bonusKickInPct: 70 },
  { id: 's13', name: 'דוד', nameEn: 'Dovid', groupId: 'hey', bonusKickInPct: 70 },
  { id: 's14', name: 'שלמה', nameEn: 'Shlomo', groupId: 'hey', bonusKickInPct: 70 },
  { id: 's15', name: 'חיים', nameEn: 'Chaim', groupId: 'hey', bonusKickInPct: 70 },
];

// Default goals per student per period
const generateDefaultGoals = (students) => {
  const goals = {};
  students.forEach(student => {
    goals[student.id] = {
      1: { minimum: 500, bonus: 650, ultimate: 800 },
      2: { minimum: 550, bonus: 700, ultimate: 850 },
      3: { minimum: 600, bonus: 750, ultimate: 900 },
    };
  });
  return goals;
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

const getWeekNumber = (dateStr, contestStartDate) => {
  const date = new Date(dateStr);
  const start = new Date(contestStartDate);
  const diffTime = date - start;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return Math.floor(diffDays / 7) + 1;
};

const getPeriodForWeek = (weekNum, periods) => {
  return periods.find(p => weekNum >= p.startWeek && weekNum <= p.endWeek);
};

const getPeriodForDate = (dateStr, contestStartDate, periods) => {
  const weekNum = getWeekNumber(dateStr, contestStartDate);
  return getPeriodForWeek(weekNum, periods);
};

const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

const formatDateHebrew = (dateStr) => {
  const days = ['יום א׳', 'יום ב׳', 'יום ג׳', 'יום ד׳', 'יום ה׳', 'יום ו׳', 'שבת'];
  const date = new Date(dateStr);
  return days[date.getDay()];
};

const getTimeRemaining = (endDate) => {
  const now = new Date();
  const end = new Date(endDate);
  const diff = end - now;
  
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
};

const getPeriodEndDate = (period, contestStartDate) => {
  const start = new Date(contestStartDate);
  const endDate = new Date(start);
  endDate.setDate(start.getDate() + (period.endWeek * 7) - 1);
  return endDate.toISOString().split('T')[0];
};

// ============================================
// STORAGE HOOKS
// ============================================

const useStorage = (key, defaultValue) => {
  const [data, setData] = useState(defaultValue);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await window.storage.get(key);
        if (result && result.value) {
          setData(JSON.parse(result.value));
        }
      } catch (err) {
        console.log(`No existing data for ${key}, using defaults`);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [key]);

  const saveData = useCallback(async (newData) => {
    try {
      await window.storage.set(key, JSON.stringify(newData));
      setData(newData);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error(`Error saving ${key}:`, err);
    }
  }, [key]);

  return [data, saveData, loading, error];
};

// ============================================
// CIRCULAR PROGRESS COMPONENT
// ============================================

const CircularProgress = ({ 
  progress, 
  size = 200, 
  strokeWidth = 12, 
  tier = 'minimum',
  label,
  sublabel,
  showPercentage = true 
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (Math.min(progress, 100) / 100) * circumference;
  
  const tierColors = {
    minimum: { stroke: '#f59e0b', bg: '#fef3c7', glow: 'rgba(245, 158, 11, 0.4)' },
    bonus: { stroke: '#22c55e', bg: '#dcfce7', glow: 'rgba(34, 197, 94, 0.4)' },
    ultimate: { stroke: '#8b5cf6', bg: '#ede9fe', glow: 'rgba(139, 92, 246, 0.4)' },
  };
  
  const colors = tierColors[tier] || tierColors.minimum;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <defs>
          <filter id={`glow-${tier}`}>
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colors.bg}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colors.stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          filter={`url(#glow-${tier})`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {showPercentage && (
          <motion.span 
            className="text-4xl font-bold"
            style={{ color: colors.stroke }}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {Math.round(progress)}%
          </motion.span>
        )}
        {label && (
          <span className="text-sm font-medium text-gray-600 mt-1">{label}</span>
        )}
        {sublabel && (
          <span className="text-xs text-gray-400">{sublabel}</span>
        )}
      </div>
    </div>
  );
};

// ============================================
// MINI PROGRESS BAR
// ============================================

const MiniProgressBar = ({ progress, tier = 'minimum', height = 8 }) => {
  const tierColors = {
    minimum: '#f59e0b',
    bonus: '#22c55e',
    ultimate: '#8b5cf6',
  };
  
  return (
    <div 
      className="w-full rounded-full overflow-hidden"
      style={{ height, backgroundColor: '#e5e7eb' }}
    >
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: tierColors[tier] }}
        initial={{ width: 0 }}
        animate={{ width: `${Math.min(progress, 100)}%` }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      />
    </div>
  );
};

// ============================================
// COUNTDOWN TIMER COMPONENT
// ============================================

const CountdownTimer = ({ endDate }) => {
  const [time, setTime] = useState(getTimeRemaining(endDate));

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(getTimeRemaining(endDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [endDate]);

  const TimeBlock = ({ value, label }) => (
    <div className="flex flex-col items-center">
      <motion.div
        key={value}
        initial={{ scale: 1.1 }}
        animate={{ scale: 1 }}
        className="bg-gradient-to-br from-amber-600 to-amber-800 text-white px-4 py-2 rounded-lg shadow-lg min-w-[60px]"
      >
        <span className="text-2xl font-bold font-mono">{String(value).padStart(2, '0')}</span>
      </motion.div>
      <span className="text-xs text-amber-700 mt-1 font-medium">{label}</span>
    </div>
  );

  return (
    <div className="flex gap-3 items-center justify-center">
      <TimeBlock value={time.days} label="DAYS" />
      <span className="text-2xl text-amber-600 font-bold">:</span>
      <TimeBlock value={time.hours} label="HRS" />
      <span className="text-2xl text-amber-600 font-bold">:</span>
      <TimeBlock value={time.minutes} label="MIN" />
      <span className="text-2xl text-amber-600 font-bold">:</span>
      <TimeBlock value={time.seconds} label="SEC" />
    </div>
  );
};

// ============================================
// STUDENT CARD COMPONENT
// ============================================

const StudentCard = ({ 
  student, 
  rank, 
  points, 
  periodPoints,
  goalProgress, 
  currentTier, 
  bonusKickedIn,
  isTopStudent 
}) => {
  const tierLabels = {
    minimum: 'Minimum',
    bonus: 'Bonus',
    ultimate: 'Ultimate'
  };

  const tierBadgeColors = {
    minimum: 'bg-amber-100 text-amber-800 border-amber-300',
    bonus: 'bg-green-100 text-green-800 border-green-300',
    ultimate: 'bg-purple-100 text-purple-800 border-purple-300',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative p-4 rounded-xl border-2 transition-all ${
        isTopStudent 
          ? 'bg-gradient-to-br from-yellow-50 to-amber-50 border-yellow-400 shadow-lg shadow-yellow-200/50' 
          : 'bg-white border-gray-200 hover:border-gray-300'
      }`}
    >
      {isTopStudent && (
        <div className="absolute -top-3 -right-3 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg">
          <span className="text-yellow-900 text-lg">⭐</span>
        </div>
      )}
      
      <div className="flex items-center gap-3">
        <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center text-white font-bold">
          {rank}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-bold text-gray-900 truncate" dir="rtl">{student.name}</h4>
            <span className={`px-2 py-0.5 text-xs rounded-full border ${tierBadgeColors[currentTier]}`}>
              {tierLabels[currentTier]}
            </span>
          </div>
          <div className="flex items-center gap-3 mt-1">
            <span className={`text-lg font-bold ${bonusKickedIn ? 'text-green-600' : 'text-gray-700'}`}>
              {points} pts
              {bonusKickedIn && <span className="ml-1 text-xs">✓</span>}
            </span>
            <span className="text-sm text-gray-500">
              ({Math.round(goalProgress)}%)
            </span>
          </div>
        </div>
        
        <div className="flex-shrink-0">
          <CircularProgress 
            progress={goalProgress} 
            size={50} 
            strokeWidth={5}
            tier={currentTier}
            showPercentage={false}
          />
        </div>
      </div>
      
      {/* Period breakdown */}
      <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-3 gap-2 text-center">
        {[1, 2, 3].map(period => (
          <div key={period} className="text-xs">
            <div className="text-gray-400">P{period}</div>
            <div className={`font-semibold ${periodPoints[period]?.bonusIncluded ? 'text-green-600' : 'text-gray-600'}`}>
              {periodPoints[period]?.total || 0}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

// ============================================
// GROUP CARD COMPONENT
// ============================================

const GroupCard = ({ 
  group, 
  students, 
  studentData, 
  topStudentIds,
  rank 
}) => {
  const sortedStudents = [...students].sort((a, b) => {
    const progressA = studentData[a.id]?.goalProgress || 0;
    const progressB = studentData[b.id]?.goalProgress || 0;
    return progressB - progressA;
  });

  const groupTotal = students.reduce((sum, s) => sum + (studentData[s.id]?.points || 0), 0);
  const avgProgress = students.length > 0 
    ? students.reduce((sum, s) => sum + (studentData[s.id]?.goalProgress || 0), 0) / students.length 
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-gradient-to-br from-slate-50 to-gray-100 rounded-2xl p-5 border border-gray-200 shadow-sm"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg">
            #{rank}
          </div>
          <div>
            <h3 className="font-bold text-lg text-gray-900" dir="rtl">{group.name}</h3>
            <p className="text-sm text-gray-500">{group.nameEn}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-indigo-600">{groupTotal}</div>
          <div className="text-xs text-gray-500">Total Points</div>
        </div>
      </div>
      
      <MiniProgressBar progress={avgProgress} tier="minimum" height={6} />
      <div className="text-xs text-gray-500 mt-1 text-center">{Math.round(avgProgress)}% avg goal progress</div>
      
      <div className="mt-4 space-y-3">
        {sortedStudents.map((student, idx) => (
          <StudentCard
            key={student.id}
            student={student}
            rank={idx + 1}
            points={studentData[student.id]?.points || 0}
            periodPoints={studentData[student.id]?.periodPoints || {}}
            goalProgress={studentData[student.id]?.goalProgress || 0}
            currentTier={studentData[student.id]?.currentTier || 'minimum'}
            bonusKickedIn={studentData[student.id]?.bonusKickedIn || false}
            isTopStudent={topStudentIds.includes(student.id)}
          />
        ))}
      </div>
    </motion.div>
  );
};

// ============================================
// MAIN LEADERBOARD DISPLAY
// ============================================

const LeaderboardDisplay = ({ 
  config,
  students, 
  groups, 
  goals,
  seiderEntries,
  dailyBonusEntries,
  weeklyBonusEntries,
  scoreLevels,
  dailyBonusTypes,
  weeklyBonusTypes,
  displayDate
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Calculate all student data
  const { studentData, currentPeriod, periodProgress, contestProgress } = useMemo(() => {
    const currentWeek = getWeekNumber(displayDate, config.contestStartDate);
    const period = getPeriodForWeek(currentWeek, config.periods) || config.periods[0];
    
    const scoreLevelMap = {};
    scoreLevels.forEach(sl => { scoreLevelMap[sl.id] = sl.value; });
    
    const dailyBonusMap = {};
    dailyBonusTypes.forEach(bt => { dailyBonusMap[bt.id] = bt.defaultValue; });
    
    const weeklyBonusMap = {};
    weeklyBonusTypes.forEach(bt => { weeklyBonusMap[bt.id] = bt.defaultValue; });
    
    const data = {};
    let totalPeriodRegular = 0;
    let totalPeriodBonus = 0;
    let periodMinGoalSum = 0;
    
    students.forEach(student => {
      const studentGoals = goals[student.id] || { 1: { minimum: 500, bonus: 650, ultimate: 800 }, 2: { minimum: 550, bonus: 700, ultimate: 850 }, 3: { minimum: 600, bonus: 750, ultimate: 900 } };
      
      let totalRegular = 0;
      let totalBonus = 0;
      const periodPoints = { 1: { regular: 0, bonus: 0, total: 0, bonusIncluded: false }, 2: { regular: 0, bonus: 0, total: 0, bonusIncluded: false }, 3: { regular: 0, bonus: 0, total: 0, bonusIncluded: false } };
      
      // Calculate seider entries
      seiderEntries.filter(e => e.studentId === student.id).forEach(entry => {
        const value = entry.valueOverride !== undefined ? entry.valueOverride : (scoreLevelMap[entry.scoreLevel] || 0);
        const entryPeriod = getPeriodForDate(entry.date, config.contestStartDate, config.periods);
        if (entryPeriod) {
          periodPoints[entryPeriod.id].regular += value;
          totalRegular += value;
        }
      });
      
      // Calculate daily bonus entries
      dailyBonusEntries.filter(e => e.studentId === student.id).forEach(entry => {
        const value = entry.valueOverride !== undefined ? entry.valueOverride : (dailyBonusMap[entry.bonusTypeId] || 0);
        const entryPeriod = getPeriodForDate(entry.date, config.contestStartDate, config.periods);
        if (entryPeriod) {
          periodPoints[entryPeriod.id].bonus += value;
          totalBonus += value;
        }
      });
      
      // Calculate weekly bonus entries
      weeklyBonusEntries.filter(e => e.studentId === student.id).forEach(entry => {
        const value = entry.valueOverride !== undefined ? entry.valueOverride : (weeklyBonusMap[entry.bonusTypeId] || 0);
        const entryPeriod = getPeriodForDate(entry.date, config.contestStartDate, config.periods);
        if (entryPeriod) {
          periodPoints[entryPeriod.id].bonus += value;
          totalBonus += value;
        }
      });
      
      // Add to period totals for kick-in calculation
      totalPeriodRegular += periodPoints[period.id].regular;
      totalPeriodBonus += periodPoints[period.id].bonus;
      periodMinGoalSum += studentGoals[period.id]?.minimum || 500;
      
      // Check student-level bonus kick-in
      const studentKickInPct = student.bonusKickInPct || config.bonusKickInPercentage;
      const studentMinGoal = studentGoals[period.id]?.minimum || 500;
      const studentBonusKickedIn = (periodPoints[period.id].regular / studentMinGoal) * 100 >= studentKickInPct;
      
      // Calculate totals with kick-in logic
      let totalPoints = totalRegular;
      Object.keys(periodPoints).forEach(pId => {
        const pGoal = studentGoals[pId]?.minimum || 500;
        const pKickedIn = (periodPoints[pId].regular / pGoal) * 100 >= studentKickInPct;
        periodPoints[pId].bonusIncluded = pKickedIn;
        periodPoints[pId].total = periodPoints[pId].regular + (pKickedIn ? periodPoints[pId].bonus : 0);
        if (pKickedIn) {
          totalPoints += periodPoints[pId].bonus;
        }
      });
      
      // Determine current tier
      const totalGoal = Object.values(studentGoals).reduce((sum, g) => sum + g.minimum, 0);
      const bonusGoal = Object.values(studentGoals).reduce((sum, g) => sum + g.bonus, 0);
      const ultimateGoal = Object.values(studentGoals).reduce((sum, g) => sum + g.ultimate, 0);
      
      let currentTier = 'minimum';
      let goalProgress = (totalPoints / totalGoal) * 100;
      
      if (totalPoints >= totalGoal) {
        currentTier = 'bonus';
        goalProgress = (totalPoints / bonusGoal) * 100;
      }
      if (totalPoints >= bonusGoal) {
        currentTier = 'ultimate';
        goalProgress = (totalPoints / ultimateGoal) * 100;
      }
      
      data[student.id] = {
        points: totalPoints,
        regular: totalRegular,
        bonus: totalBonus,
        periodPoints,
        goalProgress,
        currentTier,
        bonusKickedIn: studentBonusKickedIn,
        goals: studentGoals,
      };
    });
    
    // Calculate period-level bonus kick-in
    const periodKickedIn = periodMinGoalSum > 0 && (totalPeriodRegular / periodMinGoalSum) * 100 >= config.bonusKickInPercentage;
    
    // Calculate period progress
    const periodRegularTotal = Object.values(data).reduce((sum, d) => sum + d.periodPoints[period.id].regular, 0);
    const periodBonusTotal = Object.values(data).reduce((sum, d) => sum + d.periodPoints[period.id].bonus, 0);
    const periodTotal = periodRegularTotal + (periodKickedIn ? periodBonusTotal : 0);
    
    // Period goal progress
    const periodMinGoal = students.reduce((sum, s) => sum + (goals[s.id]?.[period.id]?.minimum || 500), 0);
    const periodBonusGoal = students.reduce((sum, s) => sum + (goals[s.id]?.[period.id]?.bonus || 650), 0);
    const periodUltimateGoal = students.reduce((sum, s) => sum + (goals[s.id]?.[period.id]?.ultimate || 800), 0);
    
    let periodTier = 'minimum';
    let periodProg = (periodTotal / periodMinGoal) * 100;
    if (periodTotal >= periodMinGoal) {
      periodTier = 'bonus';
      periodProg = (periodTotal / periodBonusGoal) * 100;
    }
    if (periodTotal >= periodBonusGoal) {
      periodTier = 'ultimate';
      periodProg = (periodTotal / periodUltimateGoal) * 100;
    }
    
    // Contest total progress
    const contestTotal = Object.values(data).reduce((sum, d) => sum + d.points, 0);
    const contestMinGoal = students.reduce((sum, s) => {
      const sg = goals[s.id] || {};
      return sum + (sg[1]?.minimum || 500) + (sg[2]?.minimum || 550) + (sg[3]?.minimum || 600);
    }, 0);
    const contestBonusGoal = students.reduce((sum, s) => {
      const sg = goals[s.id] || {};
      return sum + (sg[1]?.bonus || 650) + (sg[2]?.bonus || 700) + (sg[3]?.bonus || 750);
    }, 0);
    const contestUltimateGoal = students.reduce((sum, s) => {
      const sg = goals[s.id] || {};
      return sum + (sg[1]?.ultimate || 800) + (sg[2]?.ultimate || 850) + (sg[3]?.ultimate || 900);
    }, 0);
    
    let contestTier = 'minimum';
    let contestProg = (contestTotal / contestMinGoal) * 100;
    if (contestTotal >= contestMinGoal) {
      contestTier = 'bonus';
      contestProg = (contestTotal / contestBonusGoal) * 100;
    }
    if (contestTotal >= contestBonusGoal) {
      contestTier = 'ultimate';
      contestProg = (contestTotal / contestUltimateGoal) * 100;
    }
    
    return {
      studentData: data,
      currentPeriod: period,
      periodProgress: { progress: periodProg, tier: periodTier, total: periodTotal, kicked: periodKickedIn },
      contestProgress: { progress: contestProg, tier: contestTier, total: contestTotal },
    };
  }, [students, goals, seiderEntries, dailyBonusEntries, weeklyBonusEntries, scoreLevels, dailyBonusTypes, weeklyBonusTypes, config, displayDate]);

  // Sort groups by average progress
  const sortedGroups = useMemo(() => {
    return [...groups].sort((a, b) => {
      const studentsA = students.filter(s => s.groupId === a.id);
      const studentsB = students.filter(s => s.groupId === b.id);
      const avgA = studentsA.length > 0 ? studentsA.reduce((sum, s) => sum + (studentData[s.id]?.goalProgress || 0), 0) / studentsA.length : 0;
      const avgB = studentsB.length > 0 ? studentsB.reduce((sum, s) => sum + (studentData[s.id]?.goalProgress || 0), 0) / studentsB.length : 0;
      return avgB - avgA;
    });
  }, [groups, students, studentData]);

  // Find top 2 students
  const topStudentIds = useMemo(() => {
    return [...students]
      .sort((a, b) => (studentData[b.id]?.goalProgress || 0) - (studentData[a.id]?.goalProgress || 0))
      .slice(0, 2)
      .map(s => s.id);
  }, [students, studentData]);

  const periodEndDate = getPeriodEndDate(currentPeriod, config.contestStartDate);

  const tierLabels = {
    minimum: 'מינימום',
    bonus: 'בונוס',
    ultimate: 'אולטימייט'
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 p-6">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="text-5xl font-bold bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 bg-clip-text text-transparent mb-2" dir="rtl">
          תחרות הישיבה
        </h1>
        <p className="text-xl text-amber-200/80">6-Week Yeshiva Contest</p>
        <div className="mt-2 text-sm text-gray-400">
          {formatDate(displayDate)} • {formatDateHebrew(displayDate)}
        </div>
      </motion.div>

      {/* Progress Dials Row */}
      <div className="flex justify-center items-center gap-12 mb-8">
        {/* Period Progress - Large */}
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
          className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 text-center"
        >
          <h2 className="text-lg font-semibold text-amber-300 mb-4" dir="rtl">
            {currentPeriod.name} • שבועות {currentPeriod.startWeek}-{currentPeriod.endWeek}
          </h2>
          <CircularProgress
            progress={periodProgress.progress}
            size={220}
            strokeWidth={16}
            tier={periodProgress.tier}
            label={tierLabels[periodProgress.tier]}
            sublabel={`${periodProgress.total.toLocaleString()} pts`}
          />
          {periodProgress.kicked && (
            <div className="mt-3 px-3 py-1 bg-green-500/20 text-green-300 text-sm rounded-full inline-block">
              ✓ Bonus Kicked In
            </div>
          )}
        </motion.div>

        {/* Countdown */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white/10 backdrop-blur-sm rounded-3xl p-6 text-center"
        >
          <h3 className="text-amber-300 font-semibold mb-4">Time Remaining in Period</h3>
          <CountdownTimer endDate={periodEndDate} />
        </motion.div>

        {/* Contest Progress - Smaller */}
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
          className="bg-white/10 backdrop-blur-sm rounded-3xl p-6 text-center"
        >
          <h2 className="text-sm font-semibold text-gray-400 mb-3">Overall Contest</h2>
          <CircularProgress
            progress={contestProgress.progress}
            size={140}
            strokeWidth={10}
            tier={contestProgress.tier}
            label={tierLabels[contestProgress.tier]}
            sublabel={`${contestProgress.total.toLocaleString()} pts`}
          />
        </motion.div>
      </div>

      {/* Groups Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {sortedGroups.map((group, idx) => {
          const groupStudents = students.filter(s => s.groupId === group.id);
          return (
            <GroupCard
              key={group.id}
              group={group}
              students={groupStudents}
              studentData={studentData}
              topStudentIds={topStudentIds}
              rank={idx + 1}
            />
          );
        })}
      </div>
    </div>
  );
};

// ============================================
// DAILY SEIDER DETAIL DISPLAY
// ============================================

const SeiderDetailDisplay = ({
  config,
  students,
  groups,
  seiders,
  objectives,
  seiderEntries,
  scoreLevels,
  displayDate
}) => {
  // Group entries by student
  const studentSeiderData = useMemo(() => {
    const data = {};
    
    students.forEach(student => {
      data[student.id] = {
        student,
        seiders: {},
        dayTotal: 0
      };
      
      seiders.forEach(seider => {
        data[student.id].seiders[seider.id] = {};
        seider.objectives.forEach(objId => {
          data[student.id].seiders[seider.id][objId] = null;
        });
      });
    });
    
    const scoreLevelMap = {};
    scoreLevels.forEach(sl => { scoreLevelMap[sl.id] = sl.value; });
    
    seiderEntries
      .filter(e => e.date === displayDate)
      .forEach(entry => {
        if (data[entry.studentId]) {
          data[entry.studentId].seiders[entry.seiderId][entry.objectiveId] = entry.scoreLevel;
          const value = entry.valueOverride !== undefined ? entry.valueOverride : (scoreLevelMap[entry.scoreLevel] || 0);
          data[entry.studentId].dayTotal += value;
        }
      });
    
    return data;
  }, [students, seiders, seiderEntries, scoreLevels, displayDate]);

  const scoreLevelColors = {};
  scoreLevels.forEach(sl => { scoreLevelColors[sl.id] = sl.color; });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 p-6">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6"
      >
        <h1 className="text-4xl font-bold text-amber-400 mb-2" dir="rtl">
          פירוט סדרים יומי
        </h1>
        <p className="text-xl text-amber-200/80">Daily Seider Details</p>
        <div className="mt-2 text-lg text-gray-300">
          {formatDate(displayDate)} • {formatDateHebrew(displayDate)}
        </div>
      </motion.div>

      <div className="overflow-x-auto">
        <table className="w-full bg-white/5 backdrop-blur-sm rounded-xl overflow-hidden">
          <thead>
            <tr className="bg-white/10">
              <th className="px-4 py-3 text-left text-amber-300 font-semibold">Student</th>
              {seiders.map(seider => (
                <th key={seider.id} className="px-2 py-3 text-center" colSpan={seider.objectives.length}>
                  <div className="text-amber-300 font-semibold text-sm" dir="rtl">{seider.name}</div>
                  <div className="text-xs text-gray-400">{seider.nameEn}</div>
                </th>
              ))}
              <th className="px-4 py-3 text-center text-amber-300 font-semibold">Total</th>
            </tr>
            <tr className="bg-white/5 text-xs text-gray-400">
              <th></th>
              {seiders.flatMap(seider => 
                seider.objectives.map(objId => {
                  const obj = objectives.find(o => o.id === objId);
                  return (
                    <th key={`${seider.id}-${objId}`} className="px-1 py-1 text-center">
                      {obj?.nameEn?.charAt(0) || objId.charAt(0).toUpperCase()}
                    </th>
                  );
                })
              )}
              <th></th>
            </tr>
          </thead>
          <tbody>
            {Object.values(studentSeiderData)
              .sort((a, b) => b.dayTotal - a.dayTotal)
              .map((data, idx) => (
                <motion.tr 
                  key={data.student.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="border-t border-white/10 hover:bg-white/5"
                >
                  <td className="px-4 py-3">
                    <div className="font-semibold text-white" dir="rtl">{data.student.name}</div>
                    <div className="text-xs text-gray-400">{data.student.nameEn}</div>
                  </td>
                  {seiders.flatMap(seider => 
                    seider.objectives.map(objId => {
                      const level = data.seiders[seider.id][objId];
                      return (
                        <td key={`${seider.id}-${objId}`} className="px-1 py-2 text-center">
                          {level ? (
                            <span 
                              className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-white font-bold text-sm"
                              style={{ backgroundColor: scoreLevelColors[level] || '#6b7280' }}
                            >
                              {level}
                            </span>
                          ) : (
                            <span className="text-gray-600">-</span>
                          )}
                        </td>
                      );
                    })
                  )}
                  <td className="px-4 py-3 text-center">
                    <span className="text-xl font-bold text-amber-400">{data.dayTotal}</span>
                  </td>
                </motion.tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="mt-6 flex justify-center gap-4">
        {scoreLevels.map(level => (
          <div key={level.id} className="flex items-center gap-2">
            <span 
              className="w-6 h-6 rounded flex items-center justify-center text-white font-bold text-sm"
              style={{ backgroundColor: level.color }}
            >
              {level.id}
            </span>
            <span className="text-gray-400 text-sm">{level.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================
// DAILY BONUS DETAIL DISPLAY
// ============================================

const DailyBonusDetailDisplay = ({
  students,
  dailyBonusTypes,
  dailyBonusEntries,
  displayDate
}) => {
  const studentBonusData = useMemo(() => {
    const data = {};
    
    students.forEach(student => {
      data[student.id] = {
        student,
        bonuses: [],
        total: 0
      };
    });
    
    dailyBonusEntries
      .filter(e => e.date === displayDate)
      .forEach(entry => {
        if (data[entry.studentId]) {
          const bonusType = dailyBonusTypes.find(bt => bt.id === entry.bonusTypeId);
          const value = entry.valueOverride !== undefined ? entry.valueOverride : (bonusType?.defaultValue || 0);
          data[entry.studentId].bonuses.push({ ...entry, bonusType, value });
          data[entry.studentId].total += value;
        }
      });
    
    return data;
  }, [students, dailyBonusTypes, dailyBonusEntries, displayDate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 p-6">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6"
      >
        <h1 className="text-4xl font-bold text-green-400 mb-2" dir="rtl">
          בונוס יומי
        </h1>
        <p className="text-xl text-green-200/80">Daily Bonus Details</p>
        <div className="mt-2 text-lg text-gray-300">
          {formatDate(displayDate)} • {formatDateHebrew(displayDate)}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {Object.values(studentBonusData)
          .sort((a, b) => b.total - a.total)
          .map((data, idx) => (
            <motion.div
              key={data.student.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white/10 backdrop-blur-sm rounded-xl p-4"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-bold text-white" dir="rtl">{data.student.name}</h3>
                  <p className="text-xs text-gray-400">{data.student.nameEn}</p>
                </div>
                <div className="text-2xl font-bold text-green-400">{data.total}</div>
              </div>
              
              {data.bonuses.length > 0 ? (
                <div className="space-y-2">
                  {data.bonuses.map((bonus, i) => (
                    <div key={i} className="flex items-center justify-between bg-white/5 rounded-lg px-3 py-2">
                      <span className="text-gray-300 text-sm" dir="rtl">{bonus.bonusType?.name}</span>
                      <span className="text-green-400 font-semibold">+{bonus.value}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-500 py-4">No bonuses today</div>
              )}
            </motion.div>
          ))}
      </div>
    </div>
  );
};

// ============================================
// WEEKLY BONUS DETAIL DISPLAY
// ============================================

const WeeklyBonusDetailDisplay = ({
  config,
  students,
  weeklyBonusTypes,
  weeklyBonusEntries,
  displayDate
}) => {
  const currentWeek = getWeekNumber(displayDate, config.contestStartDate);
  
  const studentBonusData = useMemo(() => {
    const data = {};
    
    students.forEach(student => {
      data[student.id] = {
        student,
        bonuses: [],
        total: 0
      };
    });
    
    weeklyBonusEntries
      .filter(e => getWeekNumber(e.date, config.contestStartDate) === currentWeek)
      .forEach(entry => {
        if (data[entry.studentId]) {
          const bonusType = weeklyBonusTypes.find(bt => bt.id === entry.bonusTypeId);
          const value = entry.valueOverride !== undefined ? entry.valueOverride : (bonusType?.defaultValue || 0);
          data[entry.studentId].bonuses.push({ ...entry, bonusType, value });
          data[entry.studentId].total += value;
        }
      });
    
    return data;
  }, [students, weeklyBonusTypes, weeklyBonusEntries, displayDate, currentWeek, config.contestStartDate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 p-6">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6"
      >
        <h1 className="text-4xl font-bold text-purple-400 mb-2" dir="rtl">
          בונוס שבועי
        </h1>
        <p className="text-xl text-purple-200/80">Weekly Bonus Details • Week {currentWeek}</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {Object.values(studentBonusData)
          .sort((a, b) => b.total - a.total)
          .map((data, idx) => (
            <motion.div
              key={data.student.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white/10 backdrop-blur-sm rounded-xl p-4"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-bold text-white" dir="rtl">{data.student.name}</h3>
                  <p className="text-xs text-gray-400">{data.student.nameEn}</p>
                </div>
                <div className="text-2xl font-bold text-purple-400">{data.total}</div>
              </div>
              
              {data.bonuses.length > 0 ? (
                <div className="space-y-2">
                  {data.bonuses.map((bonus, i) => (
                    <div key={i} className="flex items-center justify-between bg-white/5 rounded-lg px-3 py-2">
                      <span className="text-gray-300 text-sm" dir="rtl">{bonus.bonusType?.name}</span>
                      <span className="text-purple-400 font-semibold">+{bonus.value}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-500 py-4">No bonuses this week</div>
              )}
            </motion.div>
          ))}
      </div>
    </div>
  );
};

// ============================================
// ADMIN: SEIDER ENTRY FORM
// ============================================

const SeiderEntryForm = ({
  students,
  seiders,
  objectives,
  scoreLevels,
  seiderEntries,
  onSave
}) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSeider, setSelectedSeider] = useState(seiders[0]?.id || '');
  const [entries, setEntries] = useState({});
  const [saving, setSaving] = useState(false);

  const currentSeider = seiders.find(s => s.id === selectedSeider);

  // Initialize entries from existing data
  useEffect(() => {
    const newEntries = {};
    students.forEach(student => {
      newEntries[student.id] = {};
      currentSeider?.objectives.forEach(objId => {
        const existing = seiderEntries.find(
          e => e.studentId === student.id && e.date === selectedDate && e.seiderId === selectedSeider && e.objectiveId === objId
        );
        newEntries[student.id][objId] = {
          scoreLevel: existing?.scoreLevel || '',
          valueOverride: existing?.valueOverride,
          adminNote: existing?.adminNote || ''
        };
      });
    });
    setEntries(newEntries);
  }, [selectedDate, selectedSeider, students, seiderEntries, currentSeider]);

  const handleEntryChange = (studentId, objId, field, value) => {
    setEntries(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [objId]: {
          ...prev[studentId][objId],
          [field]: value
        }
      }
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    const newEntries = [];
    
    Object.entries(entries).forEach(([studentId, objs]) => {
      Object.entries(objs).forEach(([objId, data]) => {
        if (data.scoreLevel) {
          newEntries.push({
            id: `${studentId}-${selectedDate}-${selectedSeider}-${objId}`,
            studentId,
            date: selectedDate,
            seiderId: selectedSeider,
            objectiveId: objId,
            scoreLevel: data.scoreLevel,
            valueOverride: data.valueOverride !== '' ? Number(data.valueOverride) : undefined,
            adminNote: data.adminNote,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          });
        }
      });
    });

    // Merge with existing entries (replace matching ones)
    const existingFiltered = seiderEntries.filter(e => 
      !(e.date === selectedDate && e.seiderId === selectedSeider)
    );
    
    await onSave([...existingFiltered, ...newEntries]);
    setSaving(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6" dir="rtl">הזנת סדר</h2>
      
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Seider</label>
          <select
            value={selectedSeider}
            onChange={(e) => setSelectedSeider(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            {seiders.map(seider => (
              <option key={seider.id} value={seider.id}>{seider.name} - {seider.nameEn}</option>
            ))}
          </select>
        </div>
      </div>

      {currentSeider && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Student</th>
                {currentSeider.objectives.map(objId => {
                  const obj = objectives.find(o => o.id === objId);
                  return (
                    <th key={objId} className="px-4 py-3 text-center">
                      <div className="font-semibold text-gray-700" dir="rtl">{obj?.name}</div>
                      <div className="text-xs text-gray-500">{obj?.nameEn}</div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {students.map(student => (
                <tr key={student.id} className="border-t border-gray-200 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900" dir="rtl">{student.name}</div>
                    <div className="text-xs text-gray-500">{student.nameEn}</div>
                  </td>
                  {currentSeider.objectives.map(objId => {
                    const obj = objectives.find(o => o.id === objId);
                    const allowedLevels = obj?.allowedLevels || [];
                    const entry = entries[student.id]?.[objId] || {};
                    
                    return (
                      <td key={objId} className="px-2 py-3">
                        <div className="flex flex-col gap-1">
                          <select
                            value={entry.scoreLevel || ''}
                            onChange={(e) => handleEntryChange(student.id, objId, 'scoreLevel', e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">-</option>
                            {scoreLevels
                              .filter(sl => allowedLevels.includes(sl.id))
                              .map(level => (
                                <option key={level.id} value={level.id}>
                                  {level.id} ({level.value})
                                </option>
                              ))}
                          </select>
                          <input
                            type="number"
                            placeholder="Override"
                            value={entry.valueOverride ?? ''}
                            onChange={(e) => handleEntryChange(student.id, objId, 'valueOverride', e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-xs focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {saving ? 'Saving...' : 'Save Entries'}
        </button>
      </div>
    </div>
  );
};

// ============================================
// ADMIN: BONUS ENTRY FORM
// ============================================

const BonusEntryForm = ({
  students,
  dailyBonusTypes,
  weeklyBonusTypes,
  dailyBonusEntries,
  weeklyBonusEntries,
  onSaveDaily,
  onSaveWeekly
}) => {
  const [bonusType, setBonusType] = useState('daily');
  const [selectedStudent, setSelectedStudent] = useState(students[0]?.id || '');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedBonusType, setSelectedBonusType] = useState('');
  const [valueOverride, setValueOverride] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [saving, setSaving] = useState(false);

  const currentBonusTypes = bonusType === 'daily' ? dailyBonusTypes : weeklyBonusTypes;
  const currentBonusTypeData = currentBonusTypes.find(bt => bt.id === selectedBonusType);

  useEffect(() => {
    setSelectedBonusType(currentBonusTypes[0]?.id || '');
  }, [bonusType, currentBonusTypes]);

  const handleSave = async () => {
    if (!selectedStudent || !selectedBonusType) return;
    
    setSaving(true);
    
    const newEntry = {
      id: `${selectedStudent}-${selectedDate}-${selectedBonusType}-${Date.now()}`,
      studentId: selectedStudent,
      date: selectedDate,
      bonusTypeId: selectedBonusType,
      valueOverride: valueOverride !== '' ? Number(valueOverride) : undefined,
      adminNote,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (bonusType === 'daily') {
      await onSaveDaily([...dailyBonusEntries, newEntry]);
    } else {
      await onSaveWeekly([...weeklyBonusEntries, newEntry]);
    }
    
    setValueOverride('');
    setAdminNote('');
    setSaving(false);
  };

  // Show existing entries for this student/date
  const existingEntries = bonusType === 'daily'
    ? dailyBonusEntries.filter(e => e.studentId === selectedStudent && e.date === selectedDate)
    : weeklyBonusEntries.filter(e => e.studentId === selectedStudent);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6" dir="rtl">הזנת בונוס</h2>
      
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setBonusType('daily')}
          className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
            bonusType === 'daily' 
              ? 'bg-green-600 text-white' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Daily Bonus
        </button>
        <button
          onClick={() => setBonusType('weekly')}
          className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
            bonusType === 'weekly' 
              ? 'bg-purple-600 text-white' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Weekly Bonus
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Student</label>
          <select
            value={selectedStudent}
            onChange={(e) => setSelectedStudent(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            {students.map(student => (
              <option key={student.id} value={student.id}>{student.name} - {student.nameEn}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Bonus Type</label>
          <select
            value={selectedBonusType}
            onChange={(e) => setSelectedBonusType(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            {currentBonusTypes.map(bt => (
              <option key={bt.id} value={bt.id}>{bt.name} ({bt.defaultValue} pts)</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Value Override</label>
          <input
            type="number"
            placeholder={`Default: ${currentBonusTypeData?.defaultValue || 0}`}
            value={valueOverride}
            onChange={(e) => setValueOverride(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Admin Note</label>
          <input
            type="text"
            placeholder="Internal note..."
            value={adminNote}
            onChange={(e) => setAdminNote(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={saving || !selectedBonusType}
        className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {saving ? 'Adding...' : 'Add Bonus Entry'}
      </button>

      {/* Existing entries */}
      {existingEntries.length > 0 && (
        <div className="mt-6">
          <h3 className="font-semibold text-gray-700 mb-2">Existing Entries:</h3>
          <div className="space-y-2">
            {existingEntries.map(entry => {
              const bt = currentBonusTypes.find(b => b.id === entry.bonusTypeId);
              return (
                <div key={entry.id} className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-2">
                  <span dir="rtl">{bt?.name}</span>
                  <span className="font-semibold text-green-600">
                    +{entry.valueOverride ?? bt?.defaultValue}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================
// ADMIN: CONFIGURATION PANEL
// ============================================

const ConfigPanel = ({
  students,
  groups,
  goals,
  seiders,
  objectives,
  scoreLevels,
  dailyBonusTypes,
  weeklyBonusTypes,
  config,
  onSaveStudents,
  onSaveGroups,
  onSaveGoals,
  onSaveSeiders,
  onSaveObjectives,
  onSaveScoreLevels,
  onSaveDailyBonusTypes,
  onSaveWeeklyBonusTypes,
  onSaveConfig
}) => {
  const [activeTab, setActiveTab] = useState('students');
  const [editingStudent, setEditingStudent] = useState(null);
  const [editingGoals, setEditingGoals] = useState(null);
  
  const tabs = [
    { id: 'students', label: 'Students' },
    { id: 'groups', label: 'Groups' },
    { id: 'goals', label: 'Goals' },
    { id: 'seiders', label: 'Seiders' },
    { id: 'scoring', label: 'Score Levels' },
    { id: 'bonus', label: 'Bonus Types' },
    { id: 'config', label: 'Settings' },
  ];

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Configuration</h2>
      
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.id
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Students Tab */}
      {activeTab === 'students' && (
        <div className="space-y-4">
          {students.map(student => (
            <div key={student.id} className="flex items-center gap-4 bg-gray-50 rounded-lg p-4">
              <div className="flex-1">
                <div className="font-semibold" dir="rtl">{student.name}</div>
                <div className="text-sm text-gray-500">{student.nameEn}</div>
              </div>
              <div className="text-sm text-gray-500">
                Group: {groups.find(g => g.id === student.groupId)?.nameEn}
              </div>
              <div className="text-sm text-gray-500">
                Kick-in: {student.bonusKickInPct}%
              </div>
            </div>
          ))}
          <p className="text-sm text-gray-500 italic">
            To add/edit students, modify the DEFAULT_STUDENTS in the code.
          </p>
        </div>
      )}

      {/* Goals Tab */}
      {activeTab === 'goals' && (
        <div className="space-y-4">
          {students.map(student => (
            <div key={student.id} className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="font-semibold" dir="rtl">{student.name}</div>
                  <div className="text-sm text-gray-500">{student.nameEn}</div>
                </div>
                <button
                  onClick={() => setEditingGoals(editingGoals === student.id ? null : student.id)}
                  className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700"
                >
                  {editingGoals === student.id ? 'Done' : 'Edit'}
                </button>
              </div>
              
              {editingGoals === student.id ? (
                <div className="grid grid-cols-3 gap-4">
                  {[1, 2, 3].map(period => (
                    <div key={period} className="bg-white rounded-lg p-3 border">
                      <h4 className="font-semibold mb-2">Period {period}</h4>
                      <div className="space-y-2">
                        {['minimum', 'bonus', 'ultimate'].map(tier => (
                          <div key={tier} className="flex items-center gap-2">
                            <label className="text-sm text-gray-600 w-20 capitalize">{tier}:</label>
                            <input
                              type="number"
                              value={goals[student.id]?.[period]?.[tier] || 0}
                              onChange={(e) => {
                                const newGoals = { ...goals };
                                if (!newGoals[student.id]) newGoals[student.id] = {};
                                if (!newGoals[student.id][period]) newGoals[student.id][period] = {};
                                newGoals[student.id][period][tier] = Number(e.target.value);
                                onSaveGoals(newGoals);
                              }}
                              className="flex-1 px-2 py-1 border rounded text-sm"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-4 text-sm">
                  {[1, 2, 3].map(period => (
                    <div key={period} className="text-center">
                      <div className="font-medium text-gray-700">P{period}</div>
                      <div className="text-amber-600">{goals[student.id]?.[period]?.minimum || 0}</div>
                      <div className="text-green-600">{goals[student.id]?.[period]?.bonus || 0}</div>
                      <div className="text-purple-600">{goals[student.id]?.[period]?.ultimate || 0}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Scoring Tab */}
      {activeTab === 'scoring' && (
        <div className="space-y-4">
          <h3 className="font-semibold text-gray-700">Score Levels</h3>
          <div className="grid grid-cols-5 gap-4">
            {scoreLevels.map(level => (
              <div key={level.id} className="bg-gray-50 rounded-lg p-4 text-center">
                <div 
                  className="w-12 h-12 rounded-full mx-auto mb-2 flex items-center justify-center text-white font-bold text-xl"
                  style={{ backgroundColor: level.color }}
                >
                  {level.id}
                </div>
                <div className="font-semibold">{level.value} pts</div>
                <div className="text-xs text-gray-500">{level.label}</div>
              </div>
            ))}
          </div>
          
          <h3 className="font-semibold text-gray-700 mt-6">Objective → Allowed Levels</h3>
          <div className="space-y-2">
            {objectives.map(obj => (
              <div key={obj.id} className="flex items-center gap-4 bg-gray-50 rounded-lg p-3">
                <div className="w-24 font-medium" dir="rtl">{obj.name}</div>
                <div className="text-sm text-gray-500 w-20">{obj.nameEn}</div>
                <div className="flex gap-2">
                  {obj.allowedLevels.map(level => (
                    <span key={level} className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-sm font-semibold">
                      {level}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bonus Types Tab */}
      {activeTab === 'bonus' && (
        <div className="space-y-6">
          <div>
            <h3 className="font-semibold text-gray-700 mb-3">Daily Bonus Types</h3>
            <div className="grid grid-cols-4 gap-3">
              {dailyBonusTypes.map(bt => (
                <div key={bt.id} className="bg-green-50 rounded-lg p-3 text-center">
                  <div className="font-semibold text-green-800" dir="rtl">{bt.name}</div>
                  <div className="text-xs text-gray-500">{bt.nameEn}</div>
                  <div className="text-lg font-bold text-green-600 mt-1">+{bt.defaultValue}</div>
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold text-gray-700 mb-3">Weekly Bonus Types</h3>
            <div className="grid grid-cols-5 gap-3">
              {weeklyBonusTypes.map(bt => (
                <div key={bt.id} className="bg-purple-50 rounded-lg p-3 text-center">
                  <div className="font-semibold text-purple-800" dir="rtl">{bt.name}</div>
                  <div className="text-xs text-gray-500">{bt.nameEn}</div>
                  <div className="text-lg font-bold text-purple-600 mt-1">+{bt.defaultValue}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'config' && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contest Start Date</label>
            <input
              type="date"
              value={config.contestStartDate}
              onChange={(e) => onSaveConfig({ ...config, contestStartDate: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Default Bonus Kick-In %</label>
            <input
              type="number"
              value={config.bonusKickInPercentage}
              onChange={(e) => onSaveConfig({ ...config, bonusKickInPercentage: Number(e.target.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================
// MAIN APP COMPONENT
// ============================================

export default function YeshivaContestApp() {
  // Storage hooks
  const [config, saveConfig, configLoading] = useStorage('yeshiva-contest-config', DEFAULT_CONFIG);
  const [students, saveStudents, studentsLoading] = useStorage('yeshiva-contest-students', DEFAULT_STUDENTS);
  const [groups, saveGroups, groupsLoading] = useStorage('yeshiva-contest-groups', DEFAULT_GROUPS);
  const [goals, saveGoals, goalsLoading] = useStorage('yeshiva-contest-goals', generateDefaultGoals(DEFAULT_STUDENTS));
  const [seiders, saveSeiders, seidersLoading] = useStorage('yeshiva-contest-seiders', DEFAULT_SEIDERS);
  const [objectives, saveObjectives, objectivesLoading] = useStorage('yeshiva-contest-objectives', DEFAULT_OBJECTIVES);
  const [scoreLevels, saveScoreLevels, scoreLevelsLoading] = useStorage('yeshiva-contest-score-levels', DEFAULT_SCORE_LEVELS);
  const [dailyBonusTypes, saveDailyBonusTypes, dailyBonusTypesLoading] = useStorage('yeshiva-contest-daily-bonus-types', DEFAULT_DAILY_BONUS_TYPES);
  const [weeklyBonusTypes, saveWeeklyBonusTypes, weeklyBonusTypesLoading] = useStorage('yeshiva-contest-weekly-bonus-types', DEFAULT_WEEKLY_BONUS_TYPES);
  const [seiderEntries, saveSeiderEntries, seiderEntriesLoading] = useStorage('yeshiva-contest-seider-entries', []);
  const [dailyBonusEntries, saveDailyBonusEntries, dailyBonusEntriesLoading] = useStorage('yeshiva-contest-daily-bonus-entries', []);
  const [weeklyBonusEntries, saveWeeklyBonusEntries, weeklyBonusEntriesLoading] = useStorage('yeshiva-contest-weekly-bonus-entries', []);

  // App state
  const [currentView, setCurrentView] = useState('leaderboard');
  const [displayDate, setDisplayDate] = useState(new Date().toISOString().split('T')[0]);

  // Check URL params for display mode
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const view = params.get('view');
    const date = params.get('date');
    
    if (view) setCurrentView(view);
    if (date) setDisplayDate(date);
  }, []);

  const isLoading = configLoading || studentsLoading || groupsLoading || goalsLoading || 
                    seidersLoading || objectivesLoading || scoreLevelsLoading || 
                    dailyBonusTypesLoading || weeklyBonusTypesLoading || 
                    seiderEntriesLoading || dailyBonusEntriesLoading || weeklyBonusEntriesLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-16 h-16 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-amber-400" dir="rtl">טוען...</h2>
          <p className="text-gray-400">Loading Contest Data</p>
        </motion.div>
      </div>
    );
  }

  // Display-only views (no navigation)
  const displayOnlyViews = ['leaderboard', 'seider-detail', 'daily-bonus', 'weekly-bonus'];
  const isDisplayOnly = displayOnlyViews.includes(currentView) && new URLSearchParams(window.location.search).get('display') === 'true';

  return (
    <div className="min-h-screen">
      {/* Navigation (hidden in display mode) */}
      {!isDisplayOnly && (
        <nav className="bg-slate-900 border-b border-slate-700 px-6 py-4 sticky top-0 z-50">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-amber-400" dir="rtl">תחרות הישיבה</h1>
            
            <div className="flex items-center gap-4">
              <input
                type="date"
                value={displayDate}
                onChange={(e) => setDisplayDate(e.target.value)}
                className="px-3 py-1 bg-slate-800 border border-slate-600 rounded-lg text-white text-sm"
              />
              
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentView('leaderboard')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentView === 'leaderboard' ? 'bg-amber-600 text-white' : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                  }`}
                >
                  Leaderboard
                </button>
                <button
                  onClick={() => setCurrentView('seider-detail')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentView === 'seider-detail' ? 'bg-amber-600 text-white' : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                  }`}
                >
                  Seider Detail
                </button>
                <button
                  onClick={() => setCurrentView('daily-bonus')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentView === 'daily-bonus' ? 'bg-green-600 text-white' : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                  }`}
                >
                  Daily Bonus
                </button>
                <button
                  onClick={() => setCurrentView('weekly-bonus')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentView === 'weekly-bonus' ? 'bg-purple-600 text-white' : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                  }`}
                >
                  Weekly Bonus
                </button>
                <button
                  onClick={() => setCurrentView('entry-seider')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentView === 'entry-seider' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                  }`}
                >
                  Enter Seider
                </button>
                <button
                  onClick={() => setCurrentView('entry-bonus')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentView === 'entry-bonus' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                  }`}
                >
                  Enter Bonus
                </button>
                <button
                  onClick={() => setCurrentView('config')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    currentView === 'config' ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                  }`}
                >
                  Config
                </button>
              </div>
            </div>
          </div>
        </nav>
      )}

      {/* Main Content */}
      <AnimatePresence mode="wait">
        {currentView === 'leaderboard' && (
          <motion.div
            key="leaderboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <LeaderboardDisplay
              config={config}
              students={students}
              groups={groups}
              goals={goals}
              seiderEntries={seiderEntries}
              dailyBonusEntries={dailyBonusEntries}
              weeklyBonusEntries={weeklyBonusEntries}
              scoreLevels={scoreLevels}
              dailyBonusTypes={dailyBonusTypes}
              weeklyBonusTypes={weeklyBonusTypes}
              displayDate={displayDate}
            />
          </motion.div>
        )}

        {currentView === 'seider-detail' && (
          <motion.div
            key="seider-detail"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <SeiderDetailDisplay
              config={config}
              students={students}
              groups={groups}
              seiders={seiders}
              objectives={objectives}
              seiderEntries={seiderEntries}
              scoreLevels={scoreLevels}
              displayDate={displayDate}
            />
          </motion.div>
        )}

        {currentView === 'daily-bonus' && (
          <motion.div
            key="daily-bonus"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <DailyBonusDetailDisplay
              students={students}
              dailyBonusTypes={dailyBonusTypes}
              dailyBonusEntries={dailyBonusEntries}
              displayDate={displayDate}
            />
          </motion.div>
        )}

        {currentView === 'weekly-bonus' && (
          <motion.div
            key="weekly-bonus"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <WeeklyBonusDetailDisplay
              config={config}
              students={students}
              weeklyBonusTypes={weeklyBonusTypes}
              weeklyBonusEntries={weeklyBonusEntries}
              displayDate={displayDate}
            />
          </motion.div>
        )}

        {currentView === 'entry-seider' && (
          <motion.div
            key="entry-seider"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-6 bg-gray-100 min-h-screen"
          >
            <SeiderEntryForm
              students={students}
              seiders={seiders}
              objectives={objectives}
              scoreLevels={scoreLevels}
              seiderEntries={seiderEntries}
              onSave={saveSeiderEntries}
            />
          </motion.div>
        )}

        {currentView === 'entry-bonus' && (
          <motion.div
            key="entry-bonus"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-6 bg-gray-100 min-h-screen"
          >
            <BonusEntryForm
              students={students}
              dailyBonusTypes={dailyBonusTypes}
              weeklyBonusTypes={weeklyBonusTypes}
              dailyBonusEntries={dailyBonusEntries}
              weeklyBonusEntries={weeklyBonusEntries}
              onSaveDaily={saveDailyBonusEntries}
              onSaveWeekly={saveWeeklyBonusEntries}
            />
          </motion.div>
        )}

        {currentView === 'config' && (
          <motion.div
            key="config"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-6 bg-gray-100 min-h-screen"
          >
            <ConfigPanel
              students={students}
              groups={groups}
              goals={goals}
              seiders={seiders}
              objectives={objectives}
              scoreLevels={scoreLevels}
              dailyBonusTypes={dailyBonusTypes}
              weeklyBonusTypes={weeklyBonusTypes}
              config={config}
              onSaveStudents={saveStudents}
              onSaveGroups={saveGroups}
              onSaveGoals={saveGoals}
              onSaveSeiders={saveSeiders}
              onSaveObjectives={saveObjectives}
              onSaveScoreLevels={saveScoreLevels}
              onSaveDailyBonusTypes={saveDailyBonusTypes}
              onSaveWeeklyBonusTypes={saveWeeklyBonusTypes}
              onSaveConfig={saveConfig}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
