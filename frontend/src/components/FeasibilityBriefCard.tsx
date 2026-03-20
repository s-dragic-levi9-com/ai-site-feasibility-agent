'use client';

import { useState } from 'react';
import { Locale, FeasibilityBrief, ApproveRequest } from '@/types';
import { getLabel } from '@/i18n/labels';

interface FeasibilityBriefCardProps {
  brief: FeasibilityBrief;
  locale: Locale;
}

export function FeasibilityBriefCard({ brief, locale }: FeasibilityBriefCardProps) {
  const [isApproving, setIsApproving] = useState(false);
  const [approvalStatus, setApprovalStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [approvalMessage, setApprovalMessage] = useState('');

  async function handleApprove() {
    setIsApproving(true);
    setApprovalStatus('idle');

    try {
      const approveReq: ApproveRequest = {
        run_id: brief.run_id,
        brief,
        approved_by: {
          name: 'Demo User',
          email: 'demo@example.com',
        },
      };

      const response = await fetch('/api/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(approveReq),
      });

      if (!response.ok) {
        throw new Error('Approval failed');
      }

      const result = await response.json();
      setApprovalStatus('success');
      setApprovalMessage(`Brief approved! ID: ${result.brief_id}`);
    } catch (err) {
      setApprovalStatus('error');
      setApprovalMessage(err instanceof Error ? err.message : 'Approval failed');
    } finally {
      setIsApproving(false);
    }
  }

  const sections = brief.sections;

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {getLabel(locale, 'briefTitle')}
        </h2>
        <p className="text-sm text-gray-500">ID: {brief.run_id}</p>
      </div>

      {/* Executive Summary */}
      {sections.executive_summary && (
        <div className="border-t pt-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {getLabel(locale, 'executiveSummary')}
          </h3>
          <p className="text-gray-700 text-sm leading-relaxed">
            {sections.executive_summary}
          </p>
        </div>
      )}

      {/* Grid Assessment */}
      {sections.grid_assessment && (
        <div className="border-t pt-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {getLabel(locale, 'gridAssessment')}
          </h3>
          <div className="bg-blue-50 rounded p-4 space-y-2">
            <p>
              <span className="font-medium text-gray-700">Congestion Level:</span>{' '}
              <span className={`font-bold ${
                sections.grid_assessment.level === 'High'
                  ? 'text-red-600'
                  : sections.grid_assessment.level === 'Medium'
                  ? 'text-yellow-600'
                  : 'text-green-600'
              }`}>
                {sections.grid_assessment.level}
              </span>
            </p>
            <p>
              <span className="font-medium text-gray-700">Estimated Connection Delay:</span>{' '}
              <span className="text-gray-700">
                {sections.grid_assessment.delay_months.min}–{sections.grid_assessment.delay_months.max} months
              </span>
            </p>
            {sections.grid_assessment.mitigations?.length > 0 && (
              <div>
                <p className="font-medium text-gray-700 mb-1">Mitigations:</p>
                <ul className="list-disc list-inside space-y-1">
                  {sections.grid_assessment.mitigations.map((m, i) => (
                    <li key={i} className="text-sm text-gray-700">
                      {m}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Solar Potential */}
      {sections.solar_potential && (
        <div className="border-t pt-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {getLabel(locale, 'solarPotential')}
          </h3>
          <div className="bg-green-50 rounded p-4 space-y-2">
            <p>
              <span className="font-medium text-gray-700">Estimated Capacity:</span>{' '}
              <span className="text-gray-700 font-bold">
                {sections.solar_potential.kwp_min}–{sections.solar_potential.kwp_max} kWp
              </span>
            </p>
            {sections.solar_potential.key_assumptions?.length > 0 && (
              <div>
                <p className="font-medium text-gray-700 mb-1">Assumptions:</p>
                <ul className="list-disc list-inside space-y-1">
                  {sections.solar_potential.key_assumptions.map((a, i) => (
                    <li key={i} className="text-sm text-gray-700">
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Next Steps */}
      {sections.recommended_next_steps?.length > 0 && (
        <div className="border-t pt-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {getLabel(locale, 'nextSteps')}
          </h3>
          <ol className="list-decimal list-inside space-y-2">
            {sections.recommended_next_steps.map((step, i) => (
              <li key={i} className="text-sm text-gray-700">
                {step}
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Similar References */}
      {sections.similar_references?.length > 0 && (
        <div className="border-t pt-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {getLabel(locale, 'references')}
          </h3>
          <div className="space-y-2">
            {sections.similar_references.map((ref, i) => (
              <div key={i} className="bg-gray-50 rounded p-3">
                <p className="font-medium text-gray-900">{ref.title}</p>
                <p className="text-sm text-gray-600">{ref.why_relevant}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      {sections.disclaimer && (
        <div className="border-t pt-4 bg-yellow-50 rounded p-4">
          <p className="text-xs text-gray-700 italic">
            ⚠️ {sections.disclaimer}
          </p>
        </div>
      )}

      {/* Approval Button */}
      <div className="border-t pt-4">
        {approvalStatus === 'idle' && (
          <button
            onClick={handleApprove}
            disabled={isApproving}
            className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 transition-colors"
          >
            {isApproving ? 'Approving...' : getLabel(locale, 'approveBtnText')}
          </button>
        )}
        {approvalStatus === 'success' && (
          <div className="p-4 bg-green-100 border border-green-400 text-green-700 rounded">
            ✅ {approvalMessage}
          </div>
        )}
        {approvalStatus === 'error' && (
          <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            ❌ {approvalMessage}
          </div>
        )}
      </div>
    </div>
  );
}
