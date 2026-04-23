/**
 * SymptomChecker.js — AI-powered symptom analysis for patients
 * Route: /symptoms
 */
import React, { useState } from 'react';
import Header from '../components/shared/Header';
import { aiAPI } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Activity, AlertTriangle, ChevronRight, RotateCcw, Stethoscope } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SymptomChecker() {
  const { user } = useAuth();
  const [symptoms, setSymptoms] = useState('');
  const [age,      setAge]      = useState('');
  const [gender,   setGender]   = useState('');
  const [result,   setResult]   = useState('');
  const [loading,  setLoading]  = useState(false);

  const handleCheck = async (e) => {
    e.preventDefault();
    if (!symptoms.trim()) return toast.error('Please describe your symptoms.');
    setLoading(true);
    setResult('');
    try {
      const data = await aiAPI.checkSymptoms({ symptoms, age, gender });
      setResult(data.result);
    } catch (err) {
      if (err.error?.includes('not configured')) {
        toast.error('AI not configured. Add GEMINI_API_KEY to backend .env');
      } else {
        toast.error(err.error || 'AI service unavailable. Try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setSymptoms(''); setAge(''); setGender(''); setResult(''); };

  // Format the AI result into clean paragraphs
  const formatResult = (text) => {
    return text.split('\n').filter(l => l.trim()).map((line, i) => {
      if (line.startsWith('**') || line.startsWith('##') || line.startsWith('#')) {
        const clean = line.replace(/\*\*/g, '').replace(/##?/g, '').trim();
        return <h4 key={i} className="font-bold text-slate-800 mt-3 mb-1 text-sm">{clean}</h4>;
      }
      if (line.startsWith('*') || line.startsWith('-')) {
        return <li key={i} className="text-sm text-slate-700 ml-4 mb-0.5">{line.replace(/^[*-]\s*/, '')}</li>;
      }
      return <p key={i} className="text-sm text-slate-700 mb-1">{line}</p>;
    });
  };

  return (
    <div>
      <Header title="AI Symptom Checker" subtitle="Describe your symptoms for a preliminary analysis" />
      <div className="p-6 max-w-3xl mx-auto space-y-5">

        {/* Disclaimer banner */}
        <div className="flex gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <AlertTriangle size={18} className="text-amber-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-700 font-medium">
            This AI tool provides general health information only and is NOT a substitute for
            professional medical advice, diagnosis, or treatment. Always consult a qualified doctor.
          </p>
        </div>

        {/* Input form */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <Stethoscope size={16} className="text-purple-600" />
              </div>
              <h3 className="font-bold text-slate-800">Describe Your Symptoms</h3>
            </div>
          </div>
          <form onSubmit={handleCheck} className="card-body space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Symptoms <span className="text-red-400">*</span>
              </label>
              <textarea
                value={symptoms}
                onChange={e => setSymptoms(e.target.value)}
                rows={4}
                placeholder="e.g. I have had a fever for 2 days, headache, and sore throat..."
                className="input resize-none"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Age (optional)</label>
                <input
                  type="number" min="1" max="120"
                  value={age} onChange={e => setAge(e.target.value)}
                  placeholder="e.g. 25"
                  className="input"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Gender (optional)</label>
                <select value={gender} onChange={e => setGender(e.target.value)} className="input">
                  <option value="">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 pt-1">
              {result && (
                <button type="button" onClick={reset} className="btn-secondary flex items-center gap-2">
                  <RotateCcw size={14} /> Reset
                </button>
              )}
              <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2 flex-1 justify-center">
                {loading ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Analysing...</>
                ) : (
                  <><Activity size={15} /> Analyse Symptoms <ChevronRight size={15} /></>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Result */}
        {result && (
          <div className="card border-l-4 border-l-purple-500">
            <div className="card-header">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Activity size={16} className="text-purple-600" />
                </div>
                <h3 className="font-bold text-slate-800">AI Analysis Result</h3>
              </div>
              <span className="text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded-full">AI Generated</span>
            </div>
            <div className="card-body">
              <div className="prose prose-sm max-w-none">
                <ul className="space-y-0.5 pl-0 list-none">
                  {formatResult(result)}
                </ul>
              </div>

              <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-lg">
                <p className="text-xs text-blue-700 font-medium">
                  💡 Want to see a doctor? <a href="/dashboard" className="underline font-bold">Book an appointment</a> from your dashboard.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
