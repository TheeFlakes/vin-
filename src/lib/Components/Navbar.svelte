<script lang="ts">
  import { session } from '$lib/stores/session';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';
  import { browser } from '$app/environment';
  import { signOut, getCurrentUser } from '$lib/auth.js';
  
  let isMobileMenuOpen = false;

  onMount(() => {
    // Sync session store with PocketBase auth store on component mount
    if (browser) {
      const currentUser = getCurrentUser() as any;
      if (currentUser && !$session) {
        session.set({
          id: currentUser.id,
          name: currentUser.name || '',
          username: currentUser.username || '',
          email: currentUser.email || '',
          role: currentUser.role || 'user'
        });
      }
    }
  });

  function logout() {
    // Clear PocketBase auth store
    signOut();
    // Clear custom session store
    session.clear();
    goto('/login');
  }

  function toggleMobileMenu() {
    isMobileMenuOpen = !isMobileMenuOpen;
  }

  function closeMobileMenu() {
    isMobileMenuOpen = false;
  }

  function handleLogoClick() {
    if ($session?.role === 'admin') {
      goto('/admin');
    } else if ($session) {
      goto('/dashboard');
    } else {
      scrollToSection('home');
    }
  }

  function scrollToSection(sectionId: string) {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }
  }

  function handleKeyDown(event: KeyboardEvent, action: () => void) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      action();
    }
  }

  $: logoAriaLabel = $session?.role === 'admin' 
    ? 'Go to admin dashboard' 
    : $session 
      ? 'Go to user dashboard' 
      : 'Go to home page';
</script>

<nav class="navbar" aria-label="Main navigation">
  <div class="nav-container">
    <!-- Left Section: Brand/Logo -->
    <div class="brand-section">
      <button 
        class="brand-link" 
        on:click={handleLogoClick}
        on:keydown={(e) => handleKeyDown(e, handleLogoClick)}
        aria-label={logoAriaLabel}
      >
        <div class="logo-container">
          <img src="/logo1.png" alt="Cashfluenced Logo" class="logo" />
        </div>
        <span class="brand-name">Cashfluenced</span>
      </button>
    </div>

    <!-- Middle Section: Navigation Links (Desktop) -->
    <div class="nav-links desktop-nav">
      {#if $session}
        <!-- Navigation links for logged-in users -->
        <a href="/" class="nav-link">Home</a>
        <a href="/clients" class="nav-link">Clients</a>
        <a href="/marketing" class="nav-link">Marketing</a>
        <a href="/contact" class="nav-link">Contact</a>
      {:else}
        <!-- Navigation links for logged-out users -->
        <button 
          class="nav-link" 
          on:click={() => scrollToSection('home')}
          on:keydown={(e) => handleKeyDown(e, () => scrollToSection('home'))}
        >
          Home
        </button>
        <button 
          class="nav-link" 
          on:click={() => scrollToSection('about')}
          on:keydown={(e) => handleKeyDown(e, () => scrollToSection('about'))}
        >
          About
        </button>
        <button 
          class="nav-link" 
          on:click={() => scrollToSection('services')}
          on:keydown={(e) => handleKeyDown(e, () => scrollToSection('services'))}
        >
          Services
        </button>
        <button 
          class="nav-link" 
          on:click={() => scrollToSection('contact')}
          on:keydown={(e) => handleKeyDown(e, () => scrollToSection('contact'))}
        >
          Contact
        </button>
      {/if}
    </div>

    <!-- Right Section: Action Items -->
    <div class="action-section">
      {#if $session}
        <!-- Logout Button (Desktop) -->
        <button class="logout-btn desktop-only" on:click={logout} aria-label="Logout">
          <svg class="logout-icon" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
            <path fill-rule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clip-rule="evenodd"></path>
          </svg>
          Logout
        </button>
      {:else}
        <!-- Login/Register for non-authenticated users (Desktop) -->
        <a href="/login" class="nav-link desktop-only">Login</a>
        <a href="/register" class="nav-link desktop-only">Register</a>
      {/if}

      <!-- Burger Menu Button (Mobile) -->
      <button class="burger-btn" on:click={toggleMobileMenu} aria-label="Toggle mobile menu" aria-expanded={isMobileMenuOpen}>
        <div class="burger-line {isMobileMenuOpen ? 'open' : ''}"></div>
        <div class="burger-line {isMobileMenuOpen ? 'open' : ''}"></div>
        <div class="burger-line {isMobileMenuOpen ? 'open' : ''}"></div>
      </button>
    </div>
  </div>

  <!-- Mobile Navigation Menu -->
  <div class="mobile-nav {isMobileMenuOpen ? 'open' : ''}" role="dialog" aria-label="Mobile navigation menu" aria-hidden={!isMobileMenuOpen}>
    <div class="mobile-nav-content">
      <!-- Close Button -->
      <button class="mobile-close-btn" on:click={closeMobileMenu} aria-label="Close mobile menu">
        <svg class="close-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
        </svg>
      </button>
      
      {#if $session}
        <!-- Mobile navigation links for logged-in users -->
        <a href="/" class="mobile-nav-link" on:click={() => isMobileMenuOpen = false}>Home</a>
        <a href="/clients" class="mobile-nav-link" on:click={() => isMobileMenuOpen = false}>Clients</a>
        <a href="/marketing" class="mobile-nav-link" on:click={() => isMobileMenuOpen = false}>Marketing</a>
        <a href="/contact" class="mobile-nav-link" on:click={() => isMobileMenuOpen = false}>Contact</a>
      {:else}
        <!-- Mobile navigation links for logged-out users -->
        <button 
          class="mobile-nav-link" 
          on:click={() => { scrollToSection('home'); isMobileMenuOpen = false; }}
          on:keydown={(e) => handleKeyDown(e, () => { scrollToSection('home'); isMobileMenuOpen = false; })}
        >
          Home
        </button>
        <button 
          class="mobile-nav-link" 
          on:click={() => { scrollToSection('about'); isMobileMenuOpen = false; }}
          on:keydown={(e) => handleKeyDown(e, () => { scrollToSection('about'); isMobileMenuOpen = false; })}
        >
          About
        </button>
        <button 
          class="mobile-nav-link" 
          on:click={() => { scrollToSection('services'); isMobileMenuOpen = false; }}
          on:keydown={(e) => handleKeyDown(e, () => { scrollToSection('services'); isMobileMenuOpen = false; })}
        >
          Services
        </button>
        <button 
          class="mobile-nav-link" 
          on:click={() => { scrollToSection('contact'); isMobileMenuOpen = false; }}
          on:keydown={(e) => handleKeyDown(e, () => { scrollToSection('contact'); isMobileMenuOpen = false; })}
        >
          Contact
        </button>
      {/if}
      {#if $session}
        {#if $session.role === 'admin'}
          <a href="/admin" class="mobile-nav-link" on:click={() => isMobileMenuOpen = false}>Admin</a>
        {/if}
        <a href="/dashboard" class="mobile-nav-link" on:click={() => isMobileMenuOpen = false}>Dashboard</a>
        <button class="mobile-logout-btn" on:click={() => { logout(); isMobileMenuOpen = false; }}>Logout</button>
        <div class="mobile-user-info">
          Welcome, {$session.username} ({$session.role})
        </div>
      {:else}
        <a href="/login" class="mobile-nav-link" on:click={() => isMobileMenuOpen = false}>Login</a>
        <a href="/register" class="mobile-nav-link" on:click={() => isMobileMenuOpen = false}>Register</a>
      {/if}
    </div>
  </div>
</nav>

<style>
  .navbar {
    background: #1A1A1A;
    border-bottom: 1px solid #374151;
    position: sticky;
    top: 0;
    z-index: 50;
  }

  .nav-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.75rem 1rem;
    max-width: 1280px;
    margin: 0 auto;
  }

  /* Responsive padding matching Product.svelte */
  @media (min-width: 640px) {
    .nav-container {
      padding: 0.75rem 2rem;
    }
  }

  @media (min-width: 768px) {
    .nav-container {
      padding: 0.75rem 3rem;
    }
  }

  @media (min-width: 1024px) {
    .nav-container {
      padding: 0.75rem 6rem;
    }
  }

  @media (min-width: 1280px) {
    .nav-container {
      padding: 0.75rem 8rem;
    }
  }

  /* Brand Section */
  .brand-section {
    display: flex;
    align-items: center;
  }

  .brand-link {
    display: flex;
    align-items: center;
    text-decoration: none;
    color: white;
    font-weight: bold;
    font-size: 1.25rem;
    background: none;
    border: none;
    cursor: pointer;
    padding: 0;
    transition: opacity 0.2s;
  }

  .brand-link:hover {
    opacity: 0.8;
  }

  .brand-link:focus {
    outline: 2px solid #85D5C8;
    outline-offset: 2px;
    border-radius: 0.25rem;
  }

  .logo-container {
    width: 2rem;
    height: 2rem;
    margin-right: 0.75rem;
    border-radius: 50%;
    overflow: hidden;
    background: linear-gradient(135deg, #3B82F6, #1D4ED8);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .logo {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .brand-name {
    color: white;
    font-weight: bold;
  }

  /* Navigation Links */
  .nav-links {
    display: flex;
    gap: 2rem;
    align-items: center;
  }

  .nav-link {
    color: #9CA3AF;
    text-decoration: none;
    font-weight: 500;
    transition: color 0.2s;
    background: none;
    border: none;
    cursor: pointer;
    padding: 0;
    font-size: inherit;
    font-family: inherit;
  }

  .nav-link:hover {
    color: white;
  }

  .nav-link:focus {
    outline: 2px solid #85D5C8;
    outline-offset: 2px;
    border-radius: 0.25rem;
  }

  /* Action Section */
  .action-section {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .logout-btn {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: #2563EB;
    color: white;
    border: none;
    padding: 0.5rem 1rem;
    border-radius: 0.5rem;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.2s;
  }

  .logout-btn:hover {
    background: #1D4ED8;
  }

  .logout-btn:focus {
    outline: 2px solid #85D5C8;
    outline-offset: 2px;
  }

  .logout-icon {
    width: 1rem;
    height: 1rem;
  }

  /* Burger Button */
  .burger-btn {
    display: none;
    flex-direction: column;
    justify-content: space-around;
    width: 2rem;
    height: 2rem;
    background: transparent;
    border: none;
    cursor: pointer;
    padding: 0;
    z-index: 10;
  }

  .burger-btn:focus {
    outline: 2px solid #85D5C8;
    outline-offset: 2px;
    border-radius: 0.25rem;
  }

  .burger-line {
    width: 2rem;
    height: 0.25rem;
    background: #9CA3AF;
    border-radius: 10px;
    transition: all 0.3s linear;
    position: relative;
    transform-origin: 1px;
  }

  .burger-line.open:nth-child(1) {
    transform: rotate(45deg);
  }

  .burger-line.open:nth-child(2) {
    opacity: 0;
  }

  .burger-line.open:nth-child(3) {
    transform: rotate(-45deg);
  }

  /* Mobile Navigation */
  .mobile-nav {
    position: fixed;
    top: 0;
    right: -100%;
    width: 100%;
    height: 100vh;
    background: rgba(26, 26, 26, 0.95);
    backdrop-filter: blur(10px);
    transition: right 0.3s ease-in-out;
    z-index: 40;
  }

  .mobile-nav.open {
    right: 0;
  }

  .mobile-nav-content {
    display: flex;
    flex-direction: column;
    padding: 5rem 2rem 2rem;
    height: 100%;
    background: #1A1A1A;
    margin-left: auto;
    width: 80%;
    max-width: 400px;
    position: relative;
  }

  .mobile-nav-link {
    color: #9CA3AF;
    text-decoration: none;
    padding: 1rem 0;
    border-bottom: 1px solid #374151;
    font-weight: 500;
    font-size: 1.125rem;
    transition: color 0.2s;
    background: none;
    border: none;
    cursor: pointer;
    text-align: left;
    width: 100%;
    font-family: inherit;
  }

  .mobile-nav-link:hover {
    color: white;
  }

  .mobile-nav-link:focus {
    outline: 2px solid #85D5C8;
    outline-offset: 2px;
    border-radius: 0.25rem;
  }

  .mobile-logout-btn {
    background: #2563EB;
    color: white;
    border: none;
    padding: 1rem;
    border-radius: 0.5rem;
    font-weight: 500;
    cursor: pointer;
    margin: 1rem 0;
    font-size: 1.125rem;
    transition: background-color 0.2s;
  }

  .mobile-logout-btn:hover {
    background: #1D4ED8;
  }

  .mobile-logout-btn:focus {
    outline: 2px solid #85D5C8;
    outline-offset: 2px;
  }

  .mobile-user-info {
    color: #9CA3AF;
    padding: 1rem 0;
    font-size: 0.875rem;
    margin-top: auto;
  }

  .mobile-close-btn {
    position: absolute;
    top: 1rem;
    right: 1rem;
    background: transparent;
    border: none;
    color: #9CA3AF;
    cursor: pointer;
    padding: 0.5rem;
    border-radius: 0.25rem;
    transition: color 0.2s;
  }

  .mobile-close-btn:hover {
    color: white;
  }

  .mobile-close-btn:focus {
    outline: 2px solid #85D5C8;
    outline-offset: 2px;
  }

  .close-icon {
    width: 1.5rem;
    height: 1.5rem;
  }

  .desktop-only {
    display: block;
  }

  /* Responsive Design */
  @media (max-width: 768px) {
    .desktop-nav {
      display: none;
    }

    .burger-btn {
      display: flex;
    }

    .desktop-only {
      display: none;
    }
  }

  @media (max-width: 640px) {
    .brand-name {
      font-size: 1.125rem;
    }

    .logo-container {
      width: 1.75rem;
      height: 1.75rem;
      margin-right: 0.5rem;
    }

    .mobile-nav-content {
      width: 100%;
      padding: 5rem 1rem 2rem;
    }
  }
</style>
