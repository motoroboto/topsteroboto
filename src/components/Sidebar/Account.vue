<script setup lang="ts">
import { ref } from 'vue'
import { useAccountStore } from '../../account'
import { getSupabaseErrorMessage } from '../../api/supabase'
import { getStoredCharts } from '../../helpers/localStorage'

const account = useAccountStore()
const email = ref('')
const password = ref('')
const creatingAccount = ref(false)
const busy = ref(false)
const message = ref('')

function errorText(error: unknown) {
  return getSupabaseErrorMessage(error, 'Something went wrong. Please try again.')
}

async function submit() {
  busy.value = true
  message.value = ''
  account.syncError = ''

  try {
    if (creatingAccount.value) {
      const signedIn = await account.signUp(email.value, password.value)
      message.value = signedIn
        ? 'Account created and signed in.'
        : 'Account created. Check your email to confirm your address, then sign in.'
    }
    else {
      await account.signIn(email.value, password.value)
    }
  }
  catch (error) {
    message.value = errorText(error)
  }
  finally {
    busy.value = false
  }
}

async function signOut() {
  busy.value = true
  message.value = ''

  try {
    if (account.chartsInitialized)
      await account.saveCharts(getStoredCharts())

    await account.signOut()
  }
  catch (error) {
    message.value = errorText(error)
  }
  finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="account-panel">
    <template v-if="!account.configured">
      <h2>Account</h2>
      <p>To enable accounts, configure <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in your local environment.</p>
    </template>
    <template v-else-if="account.user">
      <h2>Account</h2>
      <p>Signed in as <strong>{{ account.user.email }}</strong></p>
      <p v-if="account.syncError" class="account-message error">
        {{ account.syncError }}
      </p>
      <p v-else-if="!account.chartsInitialized" class="account-message">
        Loading your saved charts…
      </p>
      <p v-else class="account-message">
        Your charts are saved to your account.
      </p>
      <button class="account-button" :disabled="busy" @click="signOut">
        Sign out
      </button>
    </template>
    <form v-else class="account-form" @submit.prevent="submit">
      <h2>{{ creatingAccount ? 'Create account' : 'Sign in' }}</h2>
      <label for="account-email">Email</label>
      <input
        id="account-email"
        v-model.trim="email"
        type="email"
        autocomplete="email"
        required
      >
      <label for="account-password">Password</label>
      <input
        id="account-password"
        v-model="password"
        :autocomplete="creatingAccount ? 'new-password' : 'current-password'"
        type="password"
        minlength="6"
        required
      >
      <button class="account-button" type="submit" :disabled="busy">
        {{ busy ? 'Please wait…' : creatingAccount ? 'Create account' : 'Sign in' }}
      </button>
      <button
        class="account-link"
        type="button"
        :disabled="busy"
        @click="creatingAccount = !creatingAccount; message = ''"
      >
        {{ creatingAccount ? 'Already have an account? Sign in' : 'Need an account? Sign up' }}
      </button>
      <p v-if="message" class="account-message" role="status">
        {{ message }}
      </p>
      <p v-if="account.syncError" class="account-message error" role="alert">
        {{ account.syncError }}
      </p>
    </form>
  </div>
</template>

<style scoped>
.account-panel {
  display: flex;
  flex-flow: column;
  gap: 10px;
}

h2, p {
  margin: 0;
}

.account-form {
  display: flex;
  flex-flow: column;
  gap: 8px;
}

.account-form label {
  margin-top: 4px;
}

.account-button {
  margin-top: 6px;
  padding: 8px;
  border: 0;
  border-radius: 4px;
  color: #000;
  background: var(--accent);
}

.account-button:disabled,
.account-link:disabled {
  cursor: wait;
  opacity: 0.7;
}

.account-link {
  padding: 4px;
  border: 0;
  color: var(--text-color);
  background: transparent;
  text-decoration: underline;
}

.account-message {
  overflow-wrap: anywhere;
  font-size: 0.9rem;
}

.error {
  color: #ff9a9a;
}
</style>
