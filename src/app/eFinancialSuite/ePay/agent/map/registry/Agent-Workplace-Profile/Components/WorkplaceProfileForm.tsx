'use client';

import React, { useState } from 'react';
import useRouter from 'next/navigation';
import { WorkplaceProfileData } from '../types/workplace-profile.types';
import { WORKPLACE_PROFILE_CONFIG } from '../config/workplace-profile.config';
import { WorkplaceLogo } from './WorkplaceLogo';
import { WorkplaceBasicInfo } from './WorkplaceBasicInfo';
import { WorkplaceContactInfo } from './WorkplaceContactInfo';
import { WorkplaceAddress } from './WorkplaceAddress';
import { WorkplaceLocation } from './WorkplaceLocation';
import { WorkplaceServices } from './WorkplaceServices';
import { WorkplaceBusinessHours } from './WorkplaceBusinessHours';
import { WorkplaceStatus } from './WorkplaceStatus';
import { WorkplaceSaveButton } from './WorkplaceSaveButton';
import { WorkplaceProfilePreview } from './WorkplaceProfilePreview';

export const WorkplaceProfileForm: React.FC = () => {
  const [formData, setFormData] = useState<WorkplaceProfileData>(
    WORKPLACE_PROFILE_CONFIG.defaultValues
  );
  const [isSaving, setIsSaving] = useState(false);

  const handleUpdate = (updated: Partial<WorkplaceProfileData>) => {
    setFormData((prev) => ({ ...prev, ...updated }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    // Simulação de persistência
    setTimeout(() => {
      setIsSaving(false);
      alert('Perfil do estabelecimento guardado com sucesso!');
    }, 1200);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <WorkplaceLogo logoUrl={formData.logoUrl} onChange={(url) => handleUpdate({ logoUrl: url })} />
        <WorkplaceBasicInfo data={formData} onUpdate={handleUpdate} />
        <WorkplaceContactInfo data={formData} onUpdate={handleUpdate} />
        <WorkplaceAddress data={formData} onUpdate={handleUpdate} />
        <WorkplaceLocation data={formData} onUpdate={handleUpdate} />
        <WorkplaceServices data={formData} onUpdate={handleUpdate} />
        <WorkplaceBusinessHours data={formData} onUpdate={handleUpdate} />
        <WorkplaceStatus data={formData} onUpdate={handleUpdate} />
        <WorkplaceSaveButton isSaving={isSaving} onSave={handleSave} />
      </div>

      <div className="lg:col-span-1 space-y-4">
        <div className="sticky top-6">
          <WorkplaceProfilePreview data={formData} />
        </div>
      </div>
    </div>
  );
};