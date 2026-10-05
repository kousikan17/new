function calculateEventState(event) {
  if (event.event_status === 'draft' || event.event_status === 'archived') {
    return event.event_status;
  }

  const now = new Date();
  let state = event.event_status; // default to whatever is stored

  // If event has date/time, we can calculate completed/ongoing
  if (event.date) {
    const eventStartDate = new Date(event.date);
    if (event.start_time) {
      const [h, m] = event.start_time.split(':');
      eventStartDate.setHours(parseInt(h, 10), parseInt(m, 10), 0);
    }
    
    let eventEndDate = new Date(event.date);
    if (event.end_time) {
      const [h, m] = event.end_time.split(':');
      eventEndDate.setHours(parseInt(h, 10), parseInt(m, 10), 0);
    } else {
      eventEndDate.setHours(23, 59, 59);
    }

    if (now > eventEndDate) {
      return 'completed';
    }
    if (now >= eventStartDate && now <= eventEndDate) {
      return 'ongoing';
    }
  }

  // Registration dates
  if (event.registration_enabled) {
    if (event.registration_start_date && event.registration_end_date) {
      const regStart = new Date(event.registration_start_date);
      const regEnd = new Date(event.registration_end_date);
      
      if (now >= regStart && now <= regEnd) {
        return 'registration_open';
      } else if (now > regEnd) {
        return 'registration_closed';
      }
    } else if (event.registration_end_date) {
      if (now > new Date(event.registration_end_date)) {
        return 'registration_closed';
      } else {
        return 'registration_open';
      }
    } else if (event.registration_start_date) {
      if (now >= new Date(event.registration_start_date)) {
        return 'registration_open';
      }
    }
  }

  return state;
}

module.exports = { calculateEventState };
