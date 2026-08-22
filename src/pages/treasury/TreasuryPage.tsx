import React, { useState, useEffect } from 'react';
import {
  Wallet,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Target,
  PieChart as PieIcon,
  TrendingUp,
  CreditCard,
  Search,
  Filter,
  CheckCircle2,
  Trash2,
  Sparkles,
  HandCoins,
  ShieldCheck,
  PiggyBank,
  Receipt,
  X,
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { db } from '../../db/db';
import { formatToman, toPersianDigits } from '../../lib/format';
import { sound } from '../../lib/audio';
import { Transaction, Budget, FinancialGoal, DebtItem } from '../../types';

interface TreasuryPageProps {
  onAddXp: (amount: number, title: string, type: string) => void;
}

export const TreasuryPage: React.FC<TreasuryPageProps> = ({ onAddXp }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [debts, setDebts] = useState<DebtItem[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [showTxModal, setShowTxModal] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showDebtModal, setShowDebtModal] = useState(false);
  const [depositGoal, setDepositGoal] = useState<FinancialGoal | null>(null);
  const [depositAmount, setDepositAmount] = useState('');

  // New Transaction Form State
  const [txType, setTxType] = useState<'income' | 'expense'>('expense');
  const [txAmount, setTxAmount] = useState('');
  const [txTitle, setTxTitle] = useState('');
  const [txCategory, setTxCategory] = useState('خوراک و رستوران');
  const [txDescription, setTxDescription] = useState('');

  // New Goal Form State
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalCurrent, setGoalCurrent] = useState('');
  const [goalDeadline, setGoalDeadline] = useState('1405/06/31');
  const [goalCategory, setGoalCategory] = useState('پس‌انداز');

  // New Debt Form State
  const [debtPerson, setDebtPerson] = useState('');
  const [debtType, setDebtType] = useState<'debt' | 'credit'>('credit');
  const [debtAmount, setDebtAmount] = useState('');
  const [debtDescription, setDebtDescription] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const tx = await db.transactions.reverse().toArray();
    const bg = await db.budgets.toArray();
    const gl = await db.goals.toArray();
    const dbItems = await db.debts.toArray();

    setTransactions(tx);
    setBudgets(bg);
    setGoals(gl);
    setDebts(dbItems);
  };

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!txAmount || !txTitle) return;

    sound.playClick();
    const amountNum = parseFloat(txAmount.replace(/,/g, ''));
    if (isNaN(amountNum) || amountNum <= 0) return;

    const newTx: Transaction = {
      id: `tx_${Date.now()}`,
      type: txType,
      amount: amountNum,
      title: txTitle,
      category: txCategory,
      date: new Date().toISOString().split('T')[0],
      description: txDescription,
    };

    await db.transactions.add(newTx);
    sound.playSuccess();
    onAddXp(15, `ثبت تراکنش: ${txTitle}`, 'finance');

    // Reset Form
    setTxAmount('');
    setTxTitle('');
    setTxDescription('');
    setShowTxModal(false);
    loadData();
  };

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle || !goalTarget) return;

    const targetNum = parseFloat(goalTarget.replace(/,/g, ''));
    const currentNum = parseFloat(goalCurrent.replace(/,/g, '') || '0');

    const newGoal: FinancialGoal = {
      id: `g_${Date.now()}`,
      title: goalTitle,
      targetAmount: targetNum,
      currentAmount: currentNum,
      deadline: goalDeadline,
      category: goalCategory,
      icon: 'Target',
      color: '#10b981',
    };

    await db.goals.add(newGoal);
    sound.playSuccess();
    onAddXp(40, `هدف مالی جدید: ${goalTitle}`, 'finance');

    setGoalTitle('');
    setGoalTarget('');
    setGoalCurrent('');
    setShowGoalModal(false);
    loadData();
  };

  const handleDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositGoal || !depositAmount) return;

    const amount = parseFloat(depositAmount.replace(/,/g, ''));
    if (isNaN(amount) || amount <= 0) return;

    const updated = depositGoal.currentAmount + amount;
    await db.goals.update(depositGoal.id, { currentAmount: updated });
    sound.playSuccess();
    onAddXp(25, `افزایش پس‌انداز ${depositGoal.title}`, 'finance');

    setDepositAmount('');
    setDepositGoal(null);
    loadData();
  };

  const handleAddDebt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!debtPerson || !debtAmount) return;

    const amountNum = parseFloat(debtAmount.replace(/,/g, ''));
    if (isNaN(amountNum) || amountNum <= 0) return;

    const newDebt: DebtItem = {
      id: `debt_${Date.now()}`,
      personName: debtPerson,
      type: debtType,
      amount: amountNum,
      settled: false,
      description: debtDescription,
    };

    await db.debts.add(newDebt);
    sound.playSuccess();
    onAddXp(20, `ثبت حساب: ${debtPerson}`, 'finance');

    setDebtPerson('');
    setDebtAmount('');
    setDebtDescription('');
    setShowDebtModal(false);
    loadData();
  };

  const toggleDebtSettled = async (item: DebtItem) => {
    sound.playClick();
    await db.debts.update(item.id, { settled: !item.settled });
    if (!item.settled) {
      sound.playSuccess();
      onAddXp(15, `تسویه حساب با ${item.personName}`, 'finance');
    }
    loadData();
  };

  const deleteTx = async (id: string) => {
    sound.playClick();
    await db.transactions.delete(id);
    loadData();
  };

  const deleteDebt = async (id: string) => {
    sound.playClick();
    await db.debts.delete(id);
    loadData();
  };

  // Calculations
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netBalance = totalIncome - totalExpense;

  const totalCredits = debts
    .filter((d) => d.type === 'credit' && !d.settled)
    .reduce((sum, d) => sum + d.amount, 0);

  const totalDebts = debts
    .filter((d) => d.type === 'debt' && !d.settled)
    .reduce((sum, d) => sum + d.amount, 0);

  // Filtered transactions
  const filteredTransactions = transactions.filter((t) => {
    const matchesType = filterType === 'all' || t.type === filterType;
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  // Category Breakdown for pie chart
  const expenseByCategory: { [cat: string]: number } = {};
  transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      expenseByCategory[t.category] = (expenseByCategory[t.category] || 0) + t.amount;
    });

  const pieColors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#8b5cf6'];
  const pieData = Object.entries(expenseByCategory).map(([name, value]) => ({
    name,
    value,
  }));

  return (
    <div id="jiyan-treasury-page" className="space-y-6 animate-fade-in pb-16">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-white/10 glow-effect-subtle relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">خزانه و مدیریت مالی</h1>
              <p className="text-xs text-white/40">ردیابی جریان نقدینگی، بودجه‌بندی هوشمند و صندوق اهداف</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 relative z-10 w-full sm:w-auto">
          <button
            id="add-debt-btn"
            type="button"
            onClick={() => setShowDebtModal(true)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl glass-panel hover:bg-white/10 text-white/80 hover:text-white text-xs font-semibold border border-white/10 transition"
          >
            <HandCoins className="w-4 h-4 text-amber-400" />
            <span>طلب و بدهی</span>
          </button>
          <button
            id="add-tx-btn"
            type="button"
            onClick={() => setShowTxModal(true)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold glow-emerald transition active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>ثبت تراکنش</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-6 rounded-3xl glass-panel card-gradient flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">موجودی خالص</span>
            <PiggyBank className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <div className="text-2xl font-light text-white mb-1">
              {formatToman(netBalance)}
            </div>
            <p className="text-[11px] text-white/40">تفاضل کل درآمد و هزینه‌ها</p>
          </div>
        </div>

        <div className="p-6 rounded-3xl glass-panel card-gradient flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">کل درآمدها</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <div className="text-2xl font-light text-emerald-400 mb-1">
              {formatToman(totalIncome)}
            </div>
            <p className="text-[11px] text-white/40">حقوق، فریلنس و سود سرمایه</p>
          </div>
        </div>

        <div className="p-6 rounded-3xl glass-panel card-gradient flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">کل مخارج</span>
            <ArrowDownLeft className="w-4 h-4 text-rose-400" />
          </div>
          <div>
            <div className="text-2xl font-light text-rose-400 mb-1">
              {formatToman(totalExpense)}
            </div>
            <p className="text-[11px] text-white/40">تمام هزینه‌های ثبت‌شده</p>
          </div>
        </div>

        <div className="p-6 rounded-3xl glass-panel card-gradient flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">مطالبات وصول‌نشده</span>
            <HandCoins className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <div className="text-2xl font-light text-amber-400 mb-1">
              {formatToman(totalCredits)}
            </div>
            <p className="text-[11px] text-white/40">بدهی شما: {formatToman(totalDebts)}</p>
          </div>
        </div>
      </div>

      {/* Budgets & Expense Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Budgets Progress */}
        <div className="lg:col-span-2 p-6 md:p-7 rounded-3xl glass-panel card-gradient space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">بودجه‌بندی ماهانه دسته‌ها</h2>
            <span className="text-xs text-white/40">سقف مجاز مصارف</span>
          </div>

          <div className="space-y-3.5 pt-1">
            {budgets.map((b) => {
              const spent = expenseByCategory[b.category] || 0;
              const percent = Math.min(100, Math.round((spent / b.limitAmount) * 100));
              const isOver = spent > b.limitAmount;

              return (
                <div key={b.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white/90">{b.category}</span>
                    <span className="text-white/50">
                      {formatToman(spent)} از {formatToman(b.limitAmount)} ({toPersianDigits(percent)}٪)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-black/40 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isOver ? 'bg-rose-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Pie Chart */}
        <div className="p-6 md:p-7 rounded-3xl glass-panel card-gradient flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-white mb-1">تفکیک مصارف</h2>
            <p className="text-xs text-white/40 mb-4">دسته‌بندی هزینه‌های جاری</p>

            {pieData.length > 0 ? (
              <div className="h-48 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(20, 20, 28, 0.95)',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderRadius: '16px',
                        color: '#fff',
                        fontSize: '11px',
                        direction: 'rtl',
                        backdropFilter: 'blur(16px)',
                      }}
                      formatter={(v: any) => [`${formatToman(Number(v))}`, '']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-xs text-white/40 text-center py-12">هزینه‌ای ثبت نشده است.</p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 text-[10px] text-white/50 mt-2">
            {pieData.map((d, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: pieColors[i % pieColors.length] }} />
                <span>{d.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Financial Goals */}
      <div className="p-6 md:p-7 rounded-3xl glass-panel card-gradient space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">صندوق‌های پس‌انداز و اهداف</h2>
            <p className="text-xs text-white/40">چشم‌اندازهای مالی آینده شما</p>
          </div>
          <button
            type="button"
            onClick={() => setShowGoalModal(true)}
            className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-indigo-500/15 text-indigo-300 hover:bg-indigo-500/25 text-xs font-bold border border-indigo-500/30 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>هدف جدید</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {goals.map((g) => {
            const percent = Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100));
            return (
              <div key={g.id} className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{g.title}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-white/50 border border-white/5">
                    تا {g.deadline}
                  </span>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-white/50 mb-1.5">
                    <span>{formatToman(g.currentAmount)}</span>
                    <span className="text-emerald-400 font-bold">{toPersianDigits(percent)}٪</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-black/40 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-white/40">
                    هدف: {formatToman(g.targetAmount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setDepositGoal(g);
                    }}
                    className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition"
                  >
                    + واریز پس‌انداز
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Debts & Credits List */}
      {debts.length > 0 && (
        <div className="p-6 md:p-7 rounded-3xl glass-panel card-gradient space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">دفتر حساب‌ها (طلب و بدهی)</h2>
            <button
              type="button"
              onClick={() => setShowDebtModal(true)}
              className="text-xs accent-text hover:underline"
            >
              + ثبت جدید
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {debts.map((d) => (
              <div
                key={d.id}
                className={`p-4 rounded-2xl border transition flex items-center justify-between ${
                  d.settled
                    ? 'bg-black/20 border-white/5 opacity-50'
                    : 'bg-white/5 border-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => toggleDebtSettled(d)}
                    className={`w-6 h-6 rounded-lg border flex items-center justify-center transition ${
                      d.settled
                        ? 'bg-emerald-600 border-emerald-500 text-white'
                        : 'border-white/20 hover:border-white/40'
                    }`}
                  >
                    {d.settled && <span className="text-xs font-bold">✓</span>}
                  </button>
                  <div>
                    <h4 className={`text-xs font-bold ${d.settled ? 'line-through text-white/40' : 'text-white'}`}>
                      {d.personName}
                    </h4>
                    <span className="text-[10px] text-white/40">
                      {d.type === 'credit' ? 'طلب من' : 'بدهی من'} {d.description ? `• ${d.description}` : ''}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs font-bold ${
                      d.type === 'credit' ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {formatToman(d.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteDebt(d.id)}
                    className="p-1 rounded-lg text-white/30 hover:text-rose-400 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transactions History */}
      <div className="p-6 md:p-7 rounded-3xl glass-panel card-gradient space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h2 className="text-base font-bold text-white">تراکنش‌های ثبت‌شده</h2>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Search */}
            <div className="relative flex-1 sm:w-48">
              <Search className="w-3.5 h-3.5 text-white/40 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="جستجو..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-3 pr-8 py-2 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-indigo-500/50"
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex rounded-xl bg-white/5 p-1 border border-white/5">
              <button
                type="button"
                onClick={() => setFilterType('all')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                  filterType === 'all' ? 'bg-indigo-600 text-white' : 'text-white/50'
                }`}
              >
                همه
              </button>
              <button
                type="button"
                onClick={() => setFilterType('income')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                  filterType === 'income' ? 'bg-emerald-600 text-white' : 'text-white/50'
                }`}
              >
                درآمد
              </button>
              <button
                type="button"
                onClick={() => setFilterType('expense')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                  filterType === 'expense' ? 'bg-rose-600 text-white' : 'text-white/50'
                }`}
              >
                هزینه
              </button>
            </div>
          </div>
        </div>

        {/* List */}
        <div className="space-y-2.5 pt-1">
          {filteredTransactions.length === 0 ? (
            <p className="text-xs text-white/40 text-center py-6">تراکنشی یافت نشد.</p>
          ) : (
            filteredTransactions.map((tx) => (
              <div
                key={tx.id}
                className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition flex items-center justify-between"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      tx.type === 'income'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}
                  >
                    {tx.type === 'income' ? (
                      <ArrowUpRight className="w-5 h-5" />
                    ) : (
                      <ArrowDownLeft className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white/90">{tx.title}</h4>
                    <p className="text-[10px] text-white/40">
                      {tx.category} • {tx.date}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs font-bold ${
                      tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'} {formatToman(tx.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteTx(tx.id)}
                    className="p-1 rounded-lg text-white/30 hover:text-rose-400 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Transaction Modal */}
      {showTxModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md animate-fade-in overscroll-none"
          onClick={() => setShowTxModal(false)}
        >
          <form
            onSubmit={handleAddTransaction}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[82vh] overflow-y-auto my-auto text-[var(--text-primary)] relative"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">ثبت تراکنش جدید در خزانه</h3>
              <button
                type="button"
                onClick={() => setShowTxModal(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Type selector */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTxType('expense')}
                className={`py-2.5 rounded-xl text-xs font-bold transition ${
                  txType === 'expense'
                    ? 'bg-rose-600 text-white'
                    : 'bg-white/5 text-white/50'
                }`}
              >
                هزینه (-)
              </button>
              <button
                type="button"
                onClick={() => setTxType('income')}
                className={`py-2.5 rounded-xl text-xs font-bold transition ${
                  txType === 'income'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white/5 text-white/50'
                }`}
              >
                درآمد (+)
              </button>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">عنوان تراکنش</label>
              <input
                type="text"
                placeholder="مثلاً: خرید ملزومات، حقوق ماهانه..."
                value={txTitle}
                onChange={(e) => setTxTitle(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-indigo-500/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">مبلغ (تومان)</label>
              <input
                type="number"
                placeholder="مثلاً: 2500000"
                value={txAmount}
                onChange={(e) => setTxAmount(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-indigo-500/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">دسته‌بندی</label>
              <select
                value={txCategory}
                onChange={(e) => setTxCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#14141c] text-xs text-white border border-white/10 focus:outline-none focus:border-indigo-500/50"
              >
                <option value="خوراک و رستوران">خوراک و رستوران</option>
                <option value="آموزش و کتاب">آموزش و کتاب</option>
                <option value="ورزش و تندرستی">ورزش و تندرستی</option>
                <option value="تفریح و گردش">تفریح و گردش</option>
                <option value="حقوق و دستمزد">حقوق و دستمزد</option>
                <option value="فریلنسری">فریلنسری</option>
                <option value="سایر">سایر</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">توضیحات (اختیاری)</label>
              <input
                type="text"
                value={txDescription}
                onChange={(e) => setTxDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-indigo-500/50"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition glow-emerald"
              >
                ثبت تراکنش
              </button>
              <button
                type="button"
                onClick={() => setShowTxModal(false)}
                className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 text-xs transition"
              >
                انصراف
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Goal Modal */}
      {showGoalModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md animate-fade-in overscroll-none"
          onClick={() => setShowGoalModal(false)}
        >
          <form
            onSubmit={handleAddGoal}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[82vh] overflow-y-auto my-auto text-[var(--text-primary)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">ایجاد هدف مالی جدید</h3>
              <button
                type="button"
                onClick={() => setShowGoalModal(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">عنوان هدف</label>
              <input
                type="text"
                placeholder="مثلاً: صندوق بازنشستگی، خرید خانه..."
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-indigo-500/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">مبلغ نهایی هدف (تومان)</label>
              <input
                type="number"
                placeholder="مثلاً: 50000000"
                value={goalTarget}
                onChange={(e) => setGoalTarget(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-indigo-500/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">پس‌انداز اولیه موجود (تومان)</label>
              <input
                type="number"
                placeholder="0"
                value={goalCurrent}
                onChange={(e) => setGoalCurrent(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-indigo-500/50"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 rounded-xl accent-bg hover:bg-indigo-500 text-white text-xs font-bold transition glow-effect-subtle"
              >
                ایجاد هدف
              </button>
              <button
                type="button"
                onClick={() => setShowGoalModal(false)}
                className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 text-xs transition"
              >
                انصراف
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Deposit Modal */}
      {depositGoal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md animate-fade-in overscroll-none"
          onClick={() => setDepositGoal(null)}
        >
          <form
            onSubmit={handleDepositSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[82vh] overflow-y-auto my-auto text-[var(--text-primary)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">واریز به «{depositGoal.title}»</h3>
              <button
                type="button"
                onClick={() => setDepositGoal(null)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">مبلغ واریزی (تومان)</label>
              <input
                type="number"
                placeholder="مثلاً: 1000000"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                autoFocus
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition glow-emerald"
              >
                ثبت واریز
              </button>
              <button
                type="button"
                onClick={() => setDepositGoal(null)}
                className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 text-xs transition"
              >
                انصراف
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Debt Modal */}
      {showDebtModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md animate-fade-in overscroll-none"
          onClick={() => setShowDebtModal(false)}
        >
          <form
            onSubmit={handleAddDebt}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[82vh] overflow-y-auto my-auto text-[var(--text-primary)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">ثبت حساب (طلب یا بدهی)</h3>
              <button
                type="button"
                onClick={() => setShowDebtModal(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Type selector */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDebtType('credit')}
                className={`py-2.5 rounded-xl text-xs font-bold transition ${
                  debtType === 'credit'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white/5 text-white/50'
                }`}
              >
                طلب من (دیگران بدهکارند)
              </button>
              <button
                type="button"
                onClick={() => setDebtType('debt')}
                className={`py-2.5 rounded-xl text-xs font-bold transition ${
                  debtType === 'debt'
                    ? 'bg-amber-600 text-white'
                    : 'bg-white/5 text-white/50'
                }`}
              >
                بدهی من (من بدهکارم)
              </button>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">نام طرف حساب</label>
              <input
                type="text"
                placeholder="مثلاً: علی، شرکت، صاحبخانه..."
                value={debtPerson}
                onChange={(e) => setDebtPerson(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-indigo-500/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">مبلغ (تومان)</label>
              <input
                type="number"
                placeholder="مثلاً: 5000000"
                value={debtAmount}
                onChange={(e) => setDebtAmount(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-indigo-500/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">توضیحات</label>
              <input
                type="text"
                placeholder="بابت چه موضوعی..."
                value={debtDescription}
                onChange={(e) => setDebtDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-indigo-500/50"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition glow-amber"
              >
                ثبت در دفتر حساب
              </button>
              <button
                type="button"
                onClick={() => setShowDebtModal(false)}
                className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 text-xs transition"
              >
                انصراف
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

