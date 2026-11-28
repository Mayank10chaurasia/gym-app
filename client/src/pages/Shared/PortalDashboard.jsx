// Keep existing imports compatible without duplicating dashboard logic.
import React from 'react';
import TrainerDashboard from '../Trainer/Dashboard';
import MemberDashboard from '../Member/Dashboard';
export default function PortalDashboard({role}) {
 return String(role).toLowerCase()==='trainer' ? <TrainerDashboard/> : <MemberDashboard/>;
}
