"""Repository layout. Every build script and test resolves paths from here."""
import os

BUILD = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(BUILD)
DEMO_SRC = os.path.join(BUILD, 'demo')          # demo page generators
OUT = os.path.join(ROOT, 'demo')                # built Orbit demo
DIST = os.path.join(ROOT, 'dist')               # built CSS/JS bundles
COMPONENTS = os.path.join(ROOT, 'docs', 'components')
SRC = os.path.join(ROOT, 'src')                 # CSS/JS sources
