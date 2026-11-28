import api from '../services/api';
export {usePortal as useData} from './usePortal';
export async function mutate(state,method,path,body){try{state.setError('');await api[method](path,body);await state.load();return true;}catch(e){state.setError(e.response?.data?.message||e.message);return false;}}
