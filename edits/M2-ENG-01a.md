ITEM: M2-ENG-01a
CHANGELOG:
- Changed the inline script tag to type="module" so the game can import src/ modules
- TODO: M2-ENG-01a: one inline <script type="module">, tools/game-source.js reports a module with no error, harness runs in strict mode, 600-update CPU match finite
- Deviation: none
<<<<<<< SEARCH
<script>
=======
<script type="module">
>>>>>>> REPLACE
