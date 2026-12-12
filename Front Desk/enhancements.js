(function () {
  const page = document.getElementById('page');

  function dayKey(year, month, day) {
    return year + '-' + month + '-' + day;
  }

  function daySettings(year, month, day) {
    if (new Date(year, month, day).getDay() === 0) return { open: false, openAt: '08:00', closeAt: '17:00' };
    const saved = typeof getDaySettingsFor === 'function' ? getDaySettingsFor(year, month, day) : null;
    if (saved) return saved;
    const demoClosed = year === 2025 && month === 5 && (day === 22 || day === 29);
    return { open: !demoClosed, openAt: '08:00', closeAt: '17:00' };
  }

  function dateLabel(year, month, day) {
    return new Date(year, month, day).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  function isServiceVisit(appointment, service) {
    const visit = appointment.service.toLowerCase();
    const type = service.toLowerCase();
    if (type === 'check-up') return /check|exam|wellness|routine/.test(visit);
    const firstWord = type.split(/[\s&-]/)[0];
    return visit.includes(firstWord);
  }

  function serviceStatus(year, month, day, service) {
    if (!daySettings(year, month, day).open) return 'closed';
    const cap = typeof CAPACITIES === 'undefined' ? null : CAPACITIES[service];
    const selectedDemoDay = year === 2025 && month === 5 && day === 24;
    const label = dateLabel(year, month, day);
    if (cap) {
      const used = selectedDemoDay
        ? cap.booked
        : (typeof appointments === 'undefined' ? [] : appointments).filter(function (appointment) {
            return appointment.date === label && isServiceVisit(appointment, service);
          }).length;
      return used >= cap.count ? 'full' : 'available';
    }
    const total = selectedDemoDay
      ? 63
      : (typeof appointments === 'undefined' ? [] : appointments).filter(function (appointment) {
          return appointment.date === label;
        }).length;
    return total >= 63 ? 'full' : 'available';
  }

  function createButton(label, className, action, title) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = label;
    if (action) button.dataset[action.name] = action.value;
    if (title) button.title = title;
    return button;
  }

  function decorateOwnerCards() {
    page.querySelectorAll('.owner-card').forEach(function (card) {
      if (card.dataset.profileReordered) return;
      const details = card.firstElementChild;
      const stack = card.querySelector('.owner-right');
      const avatar = stack && stack.querySelector('.owner-avatar');
      const name = details && details.querySelector('.owner-name');
      const id = details && details.querySelector('.owner-id');
      if (!stack || !avatar || !name || !id) return;

      avatar.classList.add('owner-profile-avatar');
      const copy = document.createElement('div');
      copy.className = 'owner-profile-copy';
      stack.insertBefore(copy, stack.children[1] || null);
      copy.append(name, id);
      stack.classList.add('owner-profile-stack');
      card.dataset.profileReordered = 'true';
    });

    page.querySelectorAll('.profile-hero').forEach(function (hero) {
      const text = hero.textContent || '';
      if (text.includes('Owner profile')) hero.classList.add('owner-detail-hero');
    });
  }

  function sortOwnerCards(list, controls) {
    if (!list || !controls) return;
    const field = controls.querySelector('#ownerSortField').value;
    const direction = controls.querySelector('#ownerSortDirection').value === 'desc' ? -1 : 1;
    const cards = Array.from(list.querySelectorAll('.owner-card'));
    if (cards.length < 2) return;
    const originalOrder = Array.from(list.children);
    cards.sort(function (left, right) {
      let comparison;
      if (field === 'id') {
        const leftId = Number((left.querySelector('.owner-id')?.textContent || '').match(/\d+/)?.[0] || 0);
        const rightId = Number((right.querySelector('.owner-id')?.textContent || '').match(/\d+/)?.[0] || 0);
        comparison = leftId - rightId;
      } else {
        comparison = (left.querySelector('.owner-name')?.textContent || '').localeCompare(right.querySelector('.owner-name')?.textContent || '', undefined, { sensitivity: 'base' });
      }
      return comparison * direction;
    });
    if (cards.some(function (card, index) { return card !== originalOrder[index]; })) {
      cards.forEach(function (card) { list.appendChild(card); });
    }
  }

  function enhanceOwners() {
    const list = page.querySelector('.owners-list');
    const toolbar = page.querySelector('.toolbar');
    if (!list || !toolbar) return;
    let controls = page.querySelector('#ownerControls');
    if (!controls) {
      controls = document.createElement('details');
      controls.id = 'ownerControls';
      controls.className = 'owner-tools-dropdown';
      controls.innerHTML = '<summary class="owner-tools-trigger"><span class="owner-tools-trigger-icon">☷</span><span>Sort &amp; view</span><span class="owner-tools-chevron">⌄</span></summary><div class="owner-controls"><label class="owner-control-field"><span>Sort by</span><select class="select" id="ownerSortField"><option value="name">Owner name</option><option value="id">Owner ID</option></select></label><label class="owner-control-field"><span>Order</span><select class="select" id="ownerSortDirection"><option value="asc">Ascending</option><option value="desc">Descending</option></select></label><div class="profile-view-controls"><span>Profile view</span><div class="profile-view-options"><button class="profile-view-option" data-profile-view="large"><span class="view-option-icon">▦</span><span>Large tiles · 2 per row</span></button><button class="profile-view-option" data-profile-view="medium"><span class="view-option-icon">▤</span><span>Medium tiles · 4 per row</span></button><button class="profile-view-option" data-profile-view="small"><span class="view-option-icon">☷</span><span>Small tiles · 6 per row</span></button></div></div></div>';
      toolbar.insertAdjacentElement('afterend', controls);
      controls.querySelector('#ownerSortField').value = localStorage.getItem('pawcare-owner-sort') || 'name';
      controls.querySelector('#ownerSortDirection').value = localStorage.getItem('pawcare-owner-order') || 'asc';
      controls.querySelector('#ownerSortField').addEventListener('change', function (event) {
        localStorage.setItem('pawcare-owner-sort', event.target.value);
        sortOwnerCards(list, controls);
      });
      controls.querySelector('#ownerSortDirection').addEventListener('change', function (event) {
        localStorage.setItem('pawcare-owner-order', event.target.value);
        sortOwnerCards(list, controls);
      });
      controls.addEventListener('click', function (event) {
        const button = event.target.closest('[data-profile-view]');
        if (!button) return;
        const view = button.dataset.profileView;
        applyOwnerView(list, view);
        localStorage.setItem('pawcare-profile-view', view);
        controls.querySelectorAll('[data-profile-view]').forEach(function (item) { item.classList.toggle('selected', item === button); });
      });
    }
    const savedView = localStorage.getItem('pawcare-profile-view') || 'large';
    const view = savedView === 'compact' ? 'small' : savedView;
    applyOwnerView(list, view);
    controls.querySelectorAll('[data-profile-view]').forEach(function (button) {
      button.classList.toggle('selected', button.dataset.profileView === view);
    });
    sortOwnerCards(list, controls);
  }

  function applyOwnerView(list, view) {
    list.classList.remove('owner-view-large', 'owner-view-medium', 'owner-view-small', 'compact-profiles');
    list.classList.add('owner-view-' + (['large', 'medium', 'small'].includes(view) ? view : 'large'));
  }

  function decorateOwnerVisitHistory() {
    const history = Array.from(page.querySelectorAll('.card.info-card')).find(function (card) {
      return card.querySelector('h2')?.textContent.trim() === 'Visit history';
    });
    if (!history || typeof appointments === 'undefined') return;
    history.querySelectorAll('select[data-status-id]').forEach(function (select) {
      const appointment = appointments.find(function (item) { return item.id === select.dataset.statusId; });
      if (!appointment) return;
      if (appointment.status === 'Waiting') {
        const finishedAt = new Date(appointment.date + ' 23:59:59');
        appointment.status = finishedAt < new Date() ? 'Cancelled' : 'Confirmed';
      }
      const badge = document.createElement('span');
      badge.className = 'badge ' + (appointment.status === 'Confirmed' ? 'green' : appointment.status === 'Cancelled' ? 'red' : 'orange');
      badge.textContent = appointment.status;
      select.replaceWith(badge);
    });
  }

  function applyAppearanceSettings() {
    document.body.classList.toggle('dark-mode', localStorage.getItem('pawcare-dark-mode') === 'true');
    const scale = Math.max(5, Math.min(100, Number(localStorage.getItem('pawcare-text-size-v3') || 25)));
    document.documentElement.style.setProperty('--app-scale', '1');
    if (window.PawCareAppearance) window.PawCareAppearance.setTextSize(scale);
  }

  function ensureSettingsButton() {
    const actions = document.querySelector('.top-actions');
    if (!actions || actions.querySelector('#appearanceSettings')) return;
    const button = document.createElement('button');
    button.id = 'appearanceSettings';
    button.className = 'icon-button';
    button.type = 'button';
    button.title = 'Appearance settings';
    button.setAttribute('aria-label', 'Appearance settings');
    button.textContent = '⚙';
    actions.insertBefore(button, actions.firstChild);
  }

  function openAppearanceSettings() {
    const modal = document.getElementById('modal');
    const backdrop = document.getElementById('modalBackdrop');
    if (!modal || !backdrop) return;
    modal.setAttribute('data-appearance-scale-ignore', '');
    modal.innerHTML = '<div class="modal-header"><div><h2 id="modalTitle">Settings</h2><p>Adjust your account and clinic workspace.</p></div><button class="icon-button" data-action="close-modal" aria-label="Close">×</button></div><div class="settings-row"><div><strong>Dark mode</strong><p>Use a darker workspace theme.</p></div><input id="darkModeToggle" class="toggle" type="checkbox" aria-label="Dark mode"></div><div class="settings-row"><div><strong>Text size</strong><p>5% · 25% · 50% · 75% · 100%</p></div><div class="text-scale-controls"><input id="textScaleSlider" type="range" min="5" max="100" step="1" aria-label="Text size" value="25"><strong id="textScaleValue">25% · Small</strong></div></div><div class="settings-row"><div><strong>Password</strong><p>Update the password for this device’s demo account.</p></div><button class="btn" data-password-settings>Change password</button></div><p class="form-note">Appearance preferences are saved on this device.</p>';
    modal.querySelector('#darkModeToggle').checked = localStorage.getItem('pawcare-dark-mode') === 'true';
    const percent = Math.max(5, Math.min(100, Number(localStorage.getItem('pawcare-text-size-v3') || 25)));
    modal.querySelector('#textScaleSlider').value = String(percent);
    modal.querySelector('#textScaleValue').textContent = window.PawCareAppearance?.textSizeLabel(percent) || percent + '%';
    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function openPasswordSettings() {
    const modal = document.getElementById('modal');
    const backdrop = document.getElementById('modalBackdrop');
    if (!modal || !backdrop) return;
    modal.setAttribute('data-appearance-scale-ignore', '');
    const hasPassword = Boolean(window.PawCareAuth && window.PawCareAuth.hasPassword());
    modal.innerHTML = '<div class="modal-header"><div><h2 id="modalTitle">Change password</h2><p>Choose a new password for your demo account.</p></div><button class="icon-button" data-action="close-modal" aria-label="Close">×</button></div><form id="changePasswordForm"><div class="field"><label for="currentPassword">Current password</label><input class="input" id="currentPassword" name="currentPassword" type="password" autocomplete="current-password" ' + (hasPassword ? 'required' : '') + '><p class="form-note">' + (hasPassword ? 'Enter your current password to continue.' : 'No password is set yet. Leave this blank to set your first password.') + '</p></div><div class="field"><label for="newPassword">New password</label><input class="input" id="newPassword" name="newPassword" type="password" minlength="8" autocomplete="new-password" required><p class="form-note">Use at least 8 characters.</p></div><div class="field"><label for="confirmPassword">Confirm new password</label><input class="input" id="confirmPassword" name="confirmPassword" type="password" minlength="8" autocomplete="new-password" required></div><p class="password-result" id="passwordResult" hidden></p><div class="modal-actions"><button type="button" class="btn" data-password-back>Back to settings</button><button class="btn primary">Save new password</button></div></form>';
    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function makeMedicinesReadOnly() {
    if (document.getElementById('crumb')?.textContent !== 'Medicines') return;
    page.querySelectorAll('[data-action="add-medicine"], [data-medicine]').forEach(function (button) {
      button.remove();
    });
  }

  function updateTextScale(step) {
    const next = Math.max(5, Math.min(100, Math.round(Number(step))));
    localStorage.setItem('pawcare-text-size-v3', String(next));
    if (window.PawCareAppearance) window.PawCareAppearance.setTextSize(next);
    const value = document.getElementById('textScaleValue');
    if (value) value.textContent = window.PawCareAppearance?.textSizeLabel(next) || next + '%';
    const slider = document.getElementById('textScaleSlider');
    if (slider) slider.value = String(next);
  }

  function colorCalendarDays() {
    page.querySelectorAll('.day-cell[data-date]').forEach(function (cell) {
      if (typeof currentYear === 'undefined' || typeof currentMonth === 'undefined') return;
      const day = Number(cell.dataset.date);
      const settings = daySettings(currentYear, currentMonth, day);
      cell.classList.toggle('open-day', settings.open);
      cell.classList.toggle('closed', !settings.open);
      const booked = currentYear === 2025 && currentMonth === 5 && day === 24;
      cell.classList.toggle('full', booked && settings.open);
      cell.title = settings.open ? (booked ? 'Open · Full' : 'Open') : 'Closed';
    });
    if (typeof currentYear !== 'undefined' && typeof currentMonth !== 'undefined' && typeof currentDate !== 'undefined') {
      const sunday = new Date(currentYear, currentMonth, currentDate).getDay() === 0;
      const toggle = page.querySelector('#dayOpen');
      const openAt = page.querySelector('#openAt');
      const closeAt = page.querySelector('#closeAt');
      const saveHours = page.querySelector('[data-action="save-hours"]');
      if (toggle && sunday) toggle.checked = false;
      if (toggle) toggle.disabled = sunday;
      if (openAt) openAt.disabled = sunday || !toggle?.checked;
      if (closeAt) closeAt.disabled = sunday || !toggle?.checked;
      if (saveHours) saveHours.disabled = sunday;
    }
  }

  function renderBookingCalendar(form, calendar, state) {
    const service = form.elements.service.value;
    const monthStart = new Date(state.year, state.month, 1);
    const monthLength = new Date(state.year, state.month + 1, 0).getDate();
    const grid = document.createElement('div');
    grid.className = 'booking-calendar-grid';

    ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach(function (label) {
      const weekday = document.createElement('span');
      weekday.className = 'booking-weekday';
      weekday.textContent = label;
      grid.appendChild(weekday);
    });
    for (let blank = 0; blank < monthStart.getDay(); blank++) {
      grid.appendChild(document.createElement('span'));
    }

    for (let day = 1; day <= monthLength; day++) {
      const status = serviceStatus(state.year, state.month, day, service === 'Other' ? '' : service);
      const date = state.year + '-' + String(state.month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
      const button = createButton(String(day), 'booking-day ' + status, { name: 'bookingDate', value: date }, status);
      if (date === state.selected) button.classList.add('selected');
      button.disabled = status !== 'available';
      grid.appendChild(button);
    }

    const title = document.createElement('div');
    title.className = 'booking-calendar-title';
    const previous = createButton('‹', '', { name: 'bookingMonth', value: '-1' }, 'Previous month');
    const monthText = document.createElement('strong');
    monthText.textContent = monthStart.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const next = createButton('›', '', { name: 'bookingMonth', value: '1' }, 'Next month');
    title.append(previous, monthText, next);

    const note = document.createElement('p');
    note.className = 'booking-day-note';
    note.textContent = (service ? 'Availability for ' + service : 'Choose a visit reason to see available days.')
      + (state.selected ? ' · Selected ' + new Date(state.selected + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '');

    const legend = document.createElement('div');
    legend.className = 'booking-legend';
    legend.innerHTML = '<span><i class="legend-dot open"></i>Open / available</span><span><i class="legend-dot full"></i>Full</span><span><i class="legend-dot closed"></i>Closed</span>';

    calendar.replaceChildren(title, note, grid, legend);
  }

  function enhanceBookingForm() {
    const form = document.getElementById('appointmentForm');
    if (!form || form.dataset.calendarEnhanced) return;
    const dateField = form.elements.date;
    const dateWrap = dateField && dateField.closest('.field');
    if (!dateField || !dateWrap) return;

    const state = {
      year: typeof currentYear === 'undefined' ? 2025 : currentYear,
      month: typeof currentMonth === 'undefined' ? 5 : currentMonth,
      selected: ''
    };
    const calendar = document.createElement('div');
    calendar.className = 'booking-date-calendar';
    calendar.id = 'bookingDateCalendar';
    dateWrap.hidden = true;
    dateWrap.after(calendar);
    dateField.value = '';

    form.dataset.calendarEnhanced = 'true';
    form.addEventListener('change', function (event) {
      if (event.target === form.elements.service) {
        const date = state.selected;
        if (date) {
          const parts = date.split('-').map(Number);
          if (serviceStatus(parts[0], parts[1] - 1, parts[2], form.elements.service.value === 'Other' ? '' : form.elements.service.value) !== 'available') {
            state.selected = '';
            dateField.value = '';
          }
        }
        renderBookingCalendar(form, calendar, state);
      }
    });

    calendar.addEventListener('click', function (event) {
      const control = event.target.closest('[data-booking-month], [data-booking-date]');
      if (!control) return;
      if (control.dataset.bookingMonth) {
        const next = new Date(state.year, state.month + Number(control.dataset.bookingMonth), 1);
        state.year = next.getFullYear();
        state.month = next.getMonth();
      } else if (control.dataset.bookingDate) {
        state.selected = control.dataset.bookingDate;
        dateField.value = state.selected;
      }
      renderBookingCalendar(form, calendar, state);
    });

    renderBookingCalendar(form, calendar, state);
    form.addEventListener('submit', function (event) {
      if (!state.selected) {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (typeof toast === 'function') toast('Choose an available day from the calendar.', 'error');
      }
    }, true);
  }

  document.addEventListener('click', function (event) {
    if (event.target.closest('[data-action="book"]')) enhanceBookingForm();
    if (event.target.closest('#appearanceSettings')) openAppearanceSettings();
    if (event.target.closest('[data-password-settings]')) openPasswordSettings();
    if (event.target.closest('[data-password-back]')) openAppearanceSettings();
  });

  document.addEventListener('input', function (event) {
    if (event.target.id === 'textScaleSlider') updateTextScale(event.target.value);
  });

  document.addEventListener('submit', async function (event) {
    if (event.target.id !== 'changePasswordForm') return;
    event.preventDefault();
    const form = event.target;
    const resultBox = form.querySelector('#passwordResult');
    const current = form.elements.currentPassword.value;
    const next = form.elements.newPassword.value;
    if (next !== form.elements.confirmPassword.value) {
      resultBox.textContent = 'The new passwords do not match.';
      resultBox.className = 'password-result error';
      resultBox.hidden = false;
      return;
    }
    const result = await window.PawCareAuth.changePassword(current, next);
    if (!result.ok) {
      resultBox.textContent = result.message;
      resultBox.className = 'password-result error';
      resultBox.hidden = false;
      return;
    }
    form.reset();
    resultBox.textContent = 'Password updated. Use the new password next time you sign in.';
    resultBox.className = 'password-result success';
    resultBox.hidden = false;
  });

  document.addEventListener('change', function (event) {
    if (event.target.id === 'darkModeToggle') {
      localStorage.setItem('pawcare-dark-mode', String(event.target.checked));
      document.body.classList.toggle('dark-mode', event.target.checked);
    }
  });

  document.addEventListener('change', function (event) {
    if (event.target.id !== 'dayOpen' || typeof currentYear === 'undefined') return;
    if (new Date(currentYear, currentMonth, currentDate).getDay() === 0) {
      event.target.checked = false;
      colorCalendarDays();
      return;
    }
    const key = dayKey(currentYear, currentMonth, currentDate);
    const old = daySettings(currentYear, currentMonth, currentDate);
    window.setTimeout(function () {
      daySettings[key] = Object.assign({}, old, { open: event.target.checked });
      colorCalendarDays();
    }, 0);
  });

  new MutationObserver(function () {
    decorateOwnerCards();
    enhanceOwners();
    decorateOwnerVisitHistory();
    colorCalendarDays();
    makeMedicinesReadOnly();
  }).observe(page, { childList: true, subtree: true });

  applyAppearanceSettings();
  ensureSettingsButton();
  decorateOwnerCards();
  enhanceOwners();
  decorateOwnerVisitHistory();
  colorCalendarDays();
  makeMedicinesReadOnly();
})();
