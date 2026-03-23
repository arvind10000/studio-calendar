import React, { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import './App.css';

function App() {
  
  const SECRET_PASS_KEY = "CREO2026"; 
  const TEAM = ["Avin", "Preethi", "Nitsha", "Prathiksha"];

  const [events, setEvents] = useState(() => {
    const saved = localStorage.getItem('creovator_bookings');
    return saved ? JSON.parse(saved) : [];
  });

  const [isAdmin, setIsAdmin] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [tempSelection, setTempSelection] = useState(null);
  
  const [formData, setFormData] = useState({
    title: '',
    time: '',
    editor: TEAM[0]
  });

  useEffect(() => {
    localStorage.setItem('creovator_bookings', JSON.stringify(events));
  }, [events]);

  
  const parseTimeToNumber = (timeStr) => {
    const cleaned = timeStr.toLowerCase().replace(/\s/g, '');
    let [time, modifier] = cleaned.split(/(am|pm)/);
    let [hours, minutes] = time.split(':').map(Number);
    if (!minutes) minutes = 0;
    if (modifier === 'pm' && hours < 12) hours += 12;
    if (modifier === 'am' && hours === 12) hours = 0;
    return hours + minutes / 60;
  };

  const handleLogin = () => {
    if (isAdmin) {
      setIsAdmin(false);
      return;
    }
    const entry = prompt("Enter Studio Pass Key:");
    if (entry === SECRET_PASS_KEY) {
      setIsAdmin(true);
      alert("Access Granted. Welcome Editor.");
    } else {
      alert("Invalid Key.");
    }
  };

  const handleDateSelect = (info) => {
    if (!isAdmin) return;
    setTempSelection(info);
    setShowForm(true);
  };

  const saveBooking = (e) => {
    e.preventDefault();

    
    try {
      const [startInput, endInput] = formData.time.split('-').map(t => t.trim());
      if (!startInput || !endInput) throw new Error("Format Error");

      const newStart = parseTimeToNumber(startInput);
      const newEnd = parseTimeToNumber(endInput);

      const hasConflict = events.some(ev => {
        if (ev.start === tempSelection.startStr) {
          const [exStartStr, exEndStr] = ev.extendedProps.time.split('-').map(t => t.trim());
          const existingStart = parseTimeToNumber(exStartStr);
          const existingEnd = parseTimeToNumber(exEndStr);
          // Overlap detection logic
          return newStart < existingEnd && newEnd > existingStart;
        }
        return false;
      });

      if (hasConflict) {
        alert("❌ SLOT OCCUPIED: This time overlaps with an existing booking on this day.");
        return;
      }
    } catch (err) {
      alert("⚠️ INVALID TIME FORMAT: Please use '10 AM - 12 PM' or '2 PM - 5 PM'");
      return;
    }
    

    const newEvent = {
      id: String(Date.now()),
      title: formData.title,
      start: tempSelection.startStr,
      end: tempSelection.endStr,
      extendedProps: {
        time: formData.time,
        bookedBy: formData.editor
      }
    };
    setEvents([...events, newEvent]);
    setShowForm(false);
    setFormData({ ...formData, title: '', time: '' });
  };

  const deleteBooking = (info) => {
    if (!isAdmin) return;
    if (window.confirm(`Delete booking: ${info.event.title}?`)) {
      setEvents(events.filter(e => e.id !== info.event.id));
    }
  };

  return (
    <div className={`app-container ${isAdmin ? 'admin-active' : ''}`}>
      <header className="main-header">
        <div className="branding">
          <h1 className="logo pulse">CREOVATOR</h1>
          <p className="status-tag">STUDIO MASTER CALENDAR</p>
        </div>
        <button className={isAdmin ? "mode-btn editor-on" : "mode-btn"} onClick={handleLogin}>
          {isAdmin ? "EXIT ADMIN" : "ADMIN LOGIN"}
        </button>
      </header>

      {isAdmin && (
        <div className="admin-bar">
          <span>AUTHORIZED EDITORS: {TEAM.join(" • ")}</span>
        </div>
      )}

      <div className="calendar-glass">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          events={events}
          selectable={isAdmin}
          select={handleDateSelect}
          eventClick={deleteBooking}
          headerToolbar={{ left: 'prev,next today', center: 'title', right: '' }}
          height="auto"
          eventContent={(info) => (
            <div className="custom-event">
              <div className="ev-title">{info.event.title}</div>
              <div className="ev-details">{info.event.extendedProps.time}</div>
              <div className="ev-user">By: {info.event.extendedProps.bookedBy}</div>
            </div>
          )}
        />
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>New Studio Booking</h3>
            <form onSubmit={saveBooking}>
              <label>Project Name</label>
              <input required type="text" placeholder="e.g. Podcast Ep 1" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}/>
              
              <label>Timing (Format: 2 PM - 4 PM)</label>
              <input required type="text" placeholder="Start - End" value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})}/>

              <label>Editor</label>
              <select value={formData.editor} onChange={e => setFormData({...formData, editor: e.target.value})}>
                {TEAM.map(name => <option key={name} value={name}>{name}</option>)}
              </select>

              <div className="modal-btns">
                <button type="submit" className="save-btn">Verify & Save</button>
                <button type="button" className="close-btn" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;