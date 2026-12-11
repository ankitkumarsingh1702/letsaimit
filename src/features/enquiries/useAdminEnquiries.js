import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminEnquiryError, getAdminEnquiry, listAdminEnquiries, saveAdminEnquiry } from './adminEnquiryData.js';

/** Private enquiry snapshots and mutations share the real current-admin boundary. */
export function useAdminEnquiries(auth,filters) {
  const actor=useRef(auth);actor.current=auth;
  const query=JSON.stringify(filters),queryRef=useRef(query);queryRef.current=query;
  const epoch=useRef(0),alive=useRef(false),observed=useRef(auth.user?.id || null),flight=useRef(null),queued=useRef(false),refreshRef=useRef(null);
  const [state,setState]=useState({owner:null,rows:[],hasNext:false,loading:true,loaded:false,error:'',lastSynced:null});
  const [identityVersion,setIdentityVersion]=useState(0);
  const client=auth.client,userId=auth.user?.id;
  const denySnapshot=useCallback(error=>{
    const ticket=++epoch.current;queued.current=false;flight.current=null;setIdentityVersion(value=>value+1);
    setState({owner:`${actor.current.user?.id}:${ticket}:${queryRef.current}`,rows:[],hasNext:false,loading:false,loaded:false,error:error.message,lastSynced:null});
  },[]);
  const context=useCallback((ticket,requestQuery=queryRef.current)=>({client,userId,
    verifyGoogleUser:()=>actor.current.verifyGoogleUser(),checkAccess:()=>actor.current.checkAccess(),
    isCurrent:()=>alive.current&&epoch.current===ticket&&actor.current.client===client&&actor.current.user?.id===userId&&actor.current.phase==='authorized'&&observed.current===userId&&queryRef.current===requestQuery,
  }),[client,userId]);
  const refresh=useCallback(()=>{
    const ticket=epoch.current,requestQuery=queryRef.current,scope=context(ticket,requestQuery);
    if(!scope.isCurrent()||document.visibilityState==='hidden')return Promise.resolve();
    const owner=`${userId}:${ticket}:${requestQuery}`;
    if(flight.current?.owner===owner){queued.current=true;return flight.current.promise;}
    setState(previous=>({...previous,loading:!previous.loaded || previous.owner!==owner,error:previous.owner===owner?previous.error:''}));
    const work=(async()=>{
      try{const result=await listAdminEnquiries(scope,JSON.parse(requestQuery));if(scope.isCurrent())setState({owner,...result,loading:false,loaded:true,error:'',lastSynced:new Date().toISOString()});}
      catch(error){if(scope.isCurrent()&&['identity_changed','access_denied'].includes(error.code)){denySnapshot(error);return;}if(scope.isCurrent())setState(previous=>({owner,rows:['identity_changed','access_denied'].includes(error.code)||previous.owner!==owner?[]:previous.rows,hasNext:previous.owner===owner?previous.hasNext:false,loading:false,loaded:previous.owner===owner&&previous.loaded,error:error.message,lastSynced:previous.owner===owner?previous.lastSynced:null}));}
      finally{if(flight.current?.promise===work)flight.current=null;if(scope.isCurrent()&&queued.current){queued.current=false;queueMicrotask(()=>{void refreshRef.current?.();});}}
    })();flight.current={owner,promise:work};return work;
  },[context,userId,denySnapshot]);
  refreshRef.current=refresh;
  useEffect(()=>{
    alive.current=true;++epoch.current;observed.current=userId;flight.current=null;queued.current=false;
    setState({owner:null,rows:[],hasNext:false,loading:true,loaded:false,error:'',lastSynced:null});
    void refresh();
    const subscription=client?.auth?.onAuthStateChange((_event,session)=>{
      const next=session?.user?.id || null;
      if(next===observed.current&&next!==null)return;
      observed.current=next;++epoch.current;flight.current=null;queued.current=false;
      setIdentityVersion(value=>value+1);setState({owner:null,rows:[],hasNext:false,loading:true,loaded:false,error:'',lastSynced:null});
      queueMicrotask(()=>{void refreshRef.current?.();});
    });
    const update=()=>{if(document.visibilityState==='visible')void refresh();};
    const timer=window.setInterval(update,5000);window.addEventListener('focus',update);document.addEventListener('visibilitychange',update);
    return()=>{alive.current=false;++epoch.current;queued.current=false;subscription?.data?.subscription?.unsubscribe();window.clearInterval(timer);window.removeEventListener('focus',update);document.removeEventListener('visibilitychange',update);};
  },[client,userId,query,refresh]);
  const save=useCallback(async attempt=>{
    const scope=context(epoch.current);if(!scope.isCurrent())return {ok:false,code:'identity_changed',error:new AdminEnquiryError('identity_changed').message};
    const result=await saveAdminEnquiry(scope,attempt);
    if(!scope.isCurrent())return {ok:false,code:'identity_changed',error:new AdminEnquiryError('identity_changed').message};
    if(['identity_changed','access_denied'].includes(result.code)){denySnapshot(new AdminEnquiryError(result.code));return result;}
    const row=result.ok?result.row:result.latest;
    if(row)setState(previous=>({...previous,rows:previous.rows.map(saved=>saved.id===row.id&&saved.revision<=row.revision?row:saved),lastSynced:result.ok?new Date().toISOString():previous.lastSynced}));
    return result;
  },[context,denySnapshot]);
  const loadLatest=useCallback(async id=>{
    const scope=context(epoch.current);
    try {const row=await getAdminEnquiry(scope,id);if(!scope.isCurrent())throw new AdminEnquiryError('identity_changed');
      setState(previous=>({...previous,rows:previous.rows.map(saved=>saved.id===row.id&&saved.revision<=row.revision?row:saved)}));return row;
    }catch(error){if(scope.isCurrent()&&['identity_changed','access_denied'].includes(error.code))denySnapshot(error);throw error;}
  },[context,denySnapshot]);
  const owner=`${userId}:${epoch.current}:${query}`;
  const current=state.owner===owner?state:{rows:[],hasNext:false,loading:true,loaded:false,error:'',lastSynced:null};
  return {...current,refresh,save,loadLatest,identityKey:`${userId}:${identityVersion}:${epoch.current}`};
}
