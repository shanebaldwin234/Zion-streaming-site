// Vault unlock logic — light gating, not real security
const VAULT_CODE = '3333';

function unlockVault() {
  document.getElementById('lock-screen').style.display = 'none';
  document.getElementById('vault-content').classList.add('unlocked');
}

function lockVault() {
  sessionStorage.removeItem('vault-unlocked');
  document.getElementById('lock-screen').style.display = 'flex';
  document.getElementById('vault-content').classList.remove('unlocked');
  document.getElementById('code-input').value = '';
  document.getElementById('error-msg').textContent = '';
  document.getElementById('code-input').focus();
}

function checkVaultCode() {
  const input = document.getElementById('code-input');
  const err = document.getElementById('error-msg');
  if (input.value === VAULT_CODE) {
    sessionStorage.setItem('vault-unlocked', '1');
    err.textContent = '';
    unlockVault();
  } else {
    err.textContent = 'Incorrect code. Try again.';
    input.value = '';
    input.focus();
  }
}

// Submit on Enter
document.getElementById('code-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') checkVaultCode();
});

// Auto-submit when 4 digits entered
document.getElementById('code-input').addEventListener('input', e => {
  // Strip non-digits
  e.target.value = e.target.value.replace(/[^0-9]/g, '');
  if (e.target.value.length === 4) {
    setTimeout(checkVaultCode, 80);
  }
});

// Stay unlocked for the session if already verified
if (sessionStorage.getItem('vault-unlocked') === '1') {
  unlockVault();
}

document.getElementById('unlock-btn').addEventListener('click', checkVaultCode);
document.getElementById('lock-btn').addEventListener('click', lockVault);
