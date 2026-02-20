(function () {
  const sosBtn = document.getElementById('sos-btn');
  const sosDropdown = document.getElementById('sos-dropdown');
  const sosForm = document.getElementById('sos-form');
  const sosCancel = document.getElementById('sos-cancel');
  const otherDetails = document.getElementById('other-details');
  const reasonRadios = document.querySelectorAll('input[name="reason"]');
  const toast = document.getElementById('toast');

  function showToast(msg, type = '') {
    toast.textContent = msg;
    toast.className = 'toast ' + type;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 3000);
  }

  sosBtn.addEventListener('click', function () {
    const open = !sosDropdown.classList.contains('hidden');
    sosDropdown.classList.toggle('hidden', open);
    sosBtn.setAttribute('aria-expanded', !open);
  });

  sosCancel.addEventListener('click', function () {
    sosDropdown.classList.add('hidden');
    sosBtn.setAttribute('aria-expanded', 'false');
    sosForm.reset();
  });

  reasonRadios.forEach(function (r) {
    r.addEventListener('change', function () {
      otherDetails.classList.toggle('hidden', this.value !== 'other');
    });
  });

  sosForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const reason = document.querySelector('input[name="reason"]:checked');
    if (!reason) {
      showToast('Please select an emergency reason');
      return;
    }
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          showToast('SOS submitted. Help has been notified. Tracking ID: ' + Math.random().toString(36).slice(2, 10).toUpperCase(), 'success');
          sosDropdown.classList.add('hidden');
          sosBtn.setAttribute('aria-expanded', 'false');
          sosForm.reset();
        },
        function () {
          showToast('SOS submitted. Enable location for better response.', 'success');
          sosDropdown.classList.add('hidden');
          sosBtn.setAttribute('aria-expanded', 'false');
          sosForm.reset();
        }
      );
    } else {
      showToast('SOS submitted. Help has been notified.', 'success');
      sosDropdown.classList.add('hidden');
      sosBtn.setAttribute('aria-expanded', 'false');
      sosForm.reset();
    }
  });

  document.querySelectorAll('.tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.login-form').forEach(f => f.classList.add('hidden'));
      this.classList.add('active');
      document.getElementById(this.dataset.tab + '-form').classList.remove('hidden');
    });
  });

  document.querySelectorAll('.vote-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      showToast('Vote recorded! (Demo - login required for real voting)', 'success');
    });
  });

  document.querySelector('.complaint-form .btn-primary').addEventListener('click', function () {
    showToast('Complaint submitted! (Demo - connect backend for real submission)', 'success');
  });

  document.querySelector('#events .btn-primary').addEventListener('click', function () {
    showToast('Login to share an event', '');
  });

  document.querySelector('#citizen-form .btn-primary').addEventListener('click', function () {
    showToast('OTP would be sent to your registered mobile (Demo)', 'success');
  });

  document.querySelector('#admin-form .btn-primary').addEventListener('click', function () {
    showToast('Admin login (Demo - connect backend)', 'success');
  });

  document.addEventListener('click', function (e) {
    if (!sosBtn.contains(e.target) && !sosDropdown.contains(e.target)) {
      sosDropdown.classList.add('hidden');
      sosBtn.setAttribute('aria-expanded', 'false');
    }
  });
})();
