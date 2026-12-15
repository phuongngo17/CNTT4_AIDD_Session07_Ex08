const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawn, spawnSync} = require('node:child_process');
const assert = require('node:assert/strict');
const {DatabaseSync} = require('node:sqlite');

async function verify(kind, source) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), `ss7-${kind}-`));
  fs.cpSync(path.join(source, 'server'), path.join(temp, 'server'), {recursive: true, filter: p => !p.endsWith('data.db')});
  fs.writeFileSync(path.join(temp, 'package.json'), '{"type":"module"}');
  if (kind === 'ex08') {
    const db = new DatabaseSync(path.join(temp, 'server/data.db'));
    db.exec("CREATE TABLE rooms(id INTEGER PRIMARY KEY,name TEXT NOT NULL,capacity INTEGER NOT NULL); INSERT INTO rooms VALUES(1,'Ancien',6); CREATE TABLE bookings(id INTEGER PRIMARY KEY,room_id INTEGER NOT NULL,owner TEXT NOT NULL,title TEXT NOT NULL,date TEXT NOT NULL,start_time TEXT NOT NULL,end_time TEXT NOT NULL,cancelled_at TEXT); INSERT INTO bookings VALUES(23,1,'Nam','Lịch cũ','2030-01-01','09:00','10:00',NULL)");
    db.close();
  }
  const server = spawn(process.execPath, ['server/index.js'], {cwd:temp, stdio:'ignore'});
  try {
    let ready = false;
    for (let i=0; i<50; i++) { try { await fetch('http://localhost:5191/api/rooms'); ready=true; break; } catch { await new Promise(r=>setTimeout(r,100)); } }
    assert(ready, 'Server did not start');
    const req = async (url, method='GET', body) => { const res = await fetch(`http://localhost:5191${url}`, {method, headers:{'content-type':'application/json'}, body:body && JSON.stringify(body)}); return [res.status, await res.json()]; };
    const base={roomId:1,owner:'Nam',title:'Kiểm chứng',date:'2030-02-01',startTime:'09:00',endTime:'10:00'};
    if (kind === 'ex08') {
      let [, rows]=await req('/api/bookings'); assert.equal(rows[0].title,'Lịch cũ'); assert.deepEqual(rows[0].equipment,[]);
      let [status]=await req('/api/bookings','POST',{...base,equipment:['Tivi']}); assert.equal(status,400);
      [,rows]=await req('/api/bookings'); assert.equal(rows.length,1);
      [status]=await req('/api/bookings','POST',{...base,equipment:['Micro','Máy chiếu']}); assert.equal(status,201);
      [,rows]=await req('/api/bookings'); let added=rows.find(x=>x.title==='Kiểm chứng'); assert.deepEqual(added.equipment,['Máy chiếu','Micro']);
      let [s, changed]=await req(`/api/bookings/${added.id}/reschedule`,'PATCH',{startTime:'10:00',endTime:'11:00'}); assert.equal(s,200); assert.deepEqual(changed.booking.equipment,['Máy chiếu','Micro']);
      console.log('Ex08: migration dữ liệu cũ, từ chối Tivi, lưu đúng thứ tự và đổi giờ giữ thiết bị: ĐẠT');
    } else {
      let [status]=await req('/api/bookings','POST',{...base,repeatWeeks:13}); assert.equal(status,400);
      [status]=await req('/api/bookings','POST',{...base,date:'2030-02-08'}); assert.equal(status,201);
      let [s,conflict]=await req('/api/bookings','POST',{...base,repeatWeeks:3}); assert.equal(s,409); assert.deepEqual(conflict.busyDates,['2030-02-08']);
      let [ok,result]=await req('/api/bookings','POST',{...base,repeatWeeks:3,skipConflicts:true}); assert.equal(ok,201); assert.equal(result.createdCount,2);
      [status]=await req('/api/bookings','POST',{...base,roomId:2,repeatWeeks:3}); assert.equal(status,201);
      let [,rows]=await req('/api/bookings'); let series=rows.filter(x=>x.roomId===2 && x.title===base.title); assert.equal(series.length,3);
      let [,changed]=await req(`/api/bookings/${series[1].id}/reschedule`,'PATCH',{startTime:'11:00',endTime:'12:00'}); assert.equal(changed.booking.seriesId,series[1].seriesId);
      [status]=await req(`/api/bookings/${changed.booking.id}/cancel?scope=following`,'PATCH'); assert.equal(status,200);
      [,rows]=await req('/api/bookings'); series=rows.filter(x=>x.roomId===2 && x.title===base.title); assert.equal(series.length,1); assert.equal(series[0].date,'2030-02-01');
      console.log('Ex11: 13 tuần bị từ chối, báo trùng, đặt 2 tuần trống, đổi giờ giữ chuỗi, hủy từ tuần 2 giữ tuần 1: ĐẠT');
    }
  } finally { server.kill(); }
}
verify(process.argv[2],process.argv[3]).catch(e=>{console.error(e);process.exitCode=1});
