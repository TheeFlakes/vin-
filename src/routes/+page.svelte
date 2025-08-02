<script>
    import Hero from '$lib/Components/Hero.svelte';
    import Product from '$lib/Components/Product.svelte';
    import Aboutus from '$lib/Components/Aboutus.svelte';
    import Reviews from '$lib/Components/Reviews.svelte';
    import Support from '$lib/Components/Support.svelte';
</script>

<svelte:head>
    <title>Cashfluenced - Build Your Faceless Income Stream</title>
    <meta name="description" content="Learn how to make money on social media without ever showing your face. Join our creator network and start your journey to real digital income today!" />
</svelte:head>

<main>
    <section id="home" aria-labelledby="hero-heading">
        <Hero />
    </section>
    
    <section id="services" aria-labelledby="services-heading">
        <Product />
    </section>
    
    <section id="about" aria-labelledby="about-heading">
        <Aboutus />
    </section>
    
    <section id="reviews" aria-labelledby="reviews-heading">
        <Reviews />
    </section>
    
    <section id="contact" aria-labelledby="contact-heading">
        <Support />
    </section>
</main>