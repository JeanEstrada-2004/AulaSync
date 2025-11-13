import Icon from './Icon'
import { useState } from "react";
import { syncNow } from "@services/sync";
import { db } from '@data/db'

export default function SyncBar() {
  const [state, setState] = useState<"idle"|"syncing"|"done"|"error">("idle");
  const [last, setLast] = useState<string>("");
  const [result, setResult] = useState<{ processed:number; inserted:number; updated:number; errors:any[] } | null>(null)

  async function run() {
    try {
      setState("syncing");
      const res = await syncNow();
      setLast(`processed: ${res.processed}, inserted: ${res.inserted}, updated: ${res.updated}, errors: ${res.errors.length}`);
      setResult(res)
      setState("done");
    } catch {
      setState("error");
    }
  }
  return (
    <div style={{position:"fixed",bottom:12,left:12,right:12,zIndex:50}} className="card p-2 flex items-center">
      <button className="px-3 py-2 bg-sky-600 text-white rounded" onClick={run}><Icon name="sync" className="mr-1" /> Sincronizar</button>
      <button className="ml-2 px-3 py-2 bg-gray-100 rounded" onClick={async()=>{ await db.outbox.clear(); setLast('outbox vacio'); }}><Icon name="trash" className="mr-1" /> Vaciar pendientes</button>
      <span className="ml-3 text-sm">Estado: <b>{state}</b> {last && `| ${last}`}</span>
      {result?.errors?.length ? (
        <details className="mt-2">
          <summary>Ver errores ({result.errors.length})</summary>
          <ul className="text-sm">
            {result.errors.map((e:any, i:number) => (
              <li key={i}>[{e.status||''}] {e.entity||e.index} #{e.id||''} {e.field?`(${e.field})`:''}: {e.message||e.messages?.join?.(', ')||e.db_error||JSON.stringify(e)}</li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}

