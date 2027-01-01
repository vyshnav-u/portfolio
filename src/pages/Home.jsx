import React from 'react'
import Hero from '../components/Hero'
import DesignShowcase from '../components/DesignShowcase'
import Work from '../components/Work'
import Contact from '../components/Contact'
import Footer from '../components/Footer'
import ScribbleBackground from '../components/ScribbleBackground'
import Statement from '../components/Statement'
import About from '../components/About'

function Home() {
  return (
    <div>
      <ScribbleBackground>
        <Hero />
        <Statement/>
        <About/>
      </ScribbleBackground>
      <Work />
      <Contact />
      <Footer />
    </div>
  )
}

export default Home
