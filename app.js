const { createApp } = Vue;

// ─── GENRES LIST ────────────────────────────────────────────────
const GENRES = [
  'Acción', 'Aventura', 'Animación', 'Comedia', 'Crimen',
  'Documental', 'Drama', 'Fantasía', 'Horror', 'Misterio',
  'Romance', 'Ciencia Ficción', 'Thriller', 'Western'
];

// ─── COMPONENT: MOVIE FORM ──────────────────────────────────────
const MovieForm = {
  name: 'MovieForm',
  emits: ['movie-added', 'form-close'],
  data() {
    return {
      genres: GENRES,
      form: {
        title: '',
        genre: '',
        rating: '',
        year: '',
        poster: '',
        notes: ''
      },
      errors: {},
      touched: {},
      isSubmitting: false,
      posterPreview: null
    };
  },
  computed: {
    ratingStars() {
      const r = parseFloat(this.form.rating);
      if (isNaN(r) || r < 0 || r > 10) return [];
      const clamped = Math.min(Math.max(r, 0), 10);
      const scaled = clamped / 2;
      const full  = Math.min(Math.floor(scaled), 5);
      const half  = (scaled - full) >= 0.5 ? 1 : 0;
      const empty = Math.max(5 - full - half, 0);
      return [
        ...Array(full).fill('full'),
        ...Array(half).fill('half'),
        ...Array(empty).fill('empty')
      ];
    }
  },
  methods: {
    touch(field) {
      this.touched[field] = true;
      this.validateField(field);
    },
    validateField(field) {
      const v = this.form[field];
      switch (field) {
        case 'title':
          if (!v.trim()) this.errors.title = 'El título es obligatorio.';
          else if (v.trim().length < 2) this.errors.title = 'Mínimo 2 caracteres.';
          else delete this.errors.title;
          break;
        case 'genre':
          if (!v) this.errors.genre = 'Seleccioná un género.';
          else delete this.errors.genre;
          break;
        case 'rating':
          if (!v) {
            this.errors.rating = 'El rating es obligatorio.';
          } else {
            const num = parseFloat(v);
            if (isNaN(num) || num < 0 || num > 10) {
              this.errors.rating = 'Ingresá un número entre 0 y 10.';
            } else {
              delete this.errors.rating;
            }
          }
          break;
        case 'year':
          if (v) {
            const yr = parseInt(v);
            const currentYear = new Date().getFullYear();
            if (isNaN(yr) || yr < 1888 || yr > currentYear + 2) {
              this.errors.year = `Año entre 1888 y ${currentYear + 2}.`;
            } else {
              delete this.errors.year;
            }
          } else {
            delete this.errors.year;
          }
          if (!v) this.errors.year = 'Ingresá un año.';
          break;
        case 'poster':
          if (v && !this.isValidUrl(v)) {
            this.errors.poster = 'Ingresá una URL válida.';
          } else {
            delete this.errors.poster;
            this.posterPreview = v || null;
          }
          break;
      }
    },
    isValidUrl(str) {
      try { new URL(str); return true; } catch { return false; }
    },
    validateAll() {
      ['title', 'genre', 'rating', 'year', 'poster'].forEach(f => {
        this.touched[f] = true;
        this.validateField(f);
      });
      return Object.keys(this.errors).length === 0;
    },
    async submit() {
      if (!this.validateAll()) return;
      this.isSubmitting = true;
      await new Promise(r => setTimeout(r, 400));

      const movie = {
        id: Date.now(),
        title: this.form.title.trim(),
        genre: this.form.genre,
        rating: parseFloat(parseFloat(this.form.rating).toFixed(1)),
        year: this.form.year ? parseInt(this.form.year) : null,
        poster: this.form.poster.trim() || null,
        notes: this.form.notes.trim(),
        addedAt: new Date().toISOString()
      };

      this.$emit('movie-added', movie);
      this.isSubmitting = false;
    },
    reset() {
      this.form = { title: '', genre: '', rating: '', year: '', poster: '', notes: '' };
      this.errors = {};
      this.touched = {};
      this.posterPreview = null;
    }
  },
  template: //html
  `
    <div class="form-card" :class="{ 'is-submitting': isSubmitting }">
      <div class="form-grid">

        <!-- TITLE -->
        <div class="field-group field-wide">
          <label class="field-label">Título <span class="required">*</span></label>
          <input
            type="text"
            class="field-input"
            :class="{ 'has-error': errors.title && touched.title, 'is-valid': !errors.title && touched.title && form.title }"
            placeholder="ej. El padrino"
            v-model="form.title"
            @blur="touch('title')"
            @input="touch('title')"
          />
          <span class="field-error" v-if="errors.title && touched.title">{{ errors.title }}</span>
        </div>

        <!-- GENRE -->
        <div class="field-group">
          <label class="field-label">Género <span class="required">*</span></label>
          <div class="select-wrapper">
            <select
              class="field-input field-select"
              :class="{ 'has-error': errors.genre && touched.genre, 'is-valid': !errors.genre && touched.genre && form.genre }"
              v-model="form.genre"
              @blur="touch('genre')"
              @change="touch('genre')"
            >
              <option value="" disabled>Seleccionar...</option>
              <option v-for="g in genres" :key="g" :value="g">{{ g }}</option>
            </select>
            <span class="select-arrow">▾</span>
          </div>
          <span class="field-error" v-if="errors.genre && touched.genre">{{ errors.genre }}</span>
        </div>

        <!-- RATING -->
        <div class="field-group">
          <label class="field-label">Rating (0–10) <span class="required">*</span></label>
          <input
            type="number"
            class="field-input"
            :class="{ 'has-error': errors.rating && touched.rating, 'is-valid': !errors.rating && touched.rating && form.rating }"
            placeholder="ej. 8.5"
            min="0" max="10" step="0.1"
            v-model="form.rating"
            @blur="touch('rating')"
            @input="touch('rating')"
          />
          <div class="rating-preview" v-if="form.rating && !errors.rating">
            <span
              v-for="(star, i) in ratingStars"
              :key="i"
              class="star-preview"
              :class="star"
            >{{ star === 'full' ? '★' : star === 'half' ? '½' : '☆' }}</span>
          </div>
          <span class="field-error" v-if="errors.rating && touched.rating">{{ errors.rating }}</span>
        </div>

        <!-- YEAR -->
        <div class="field-group">
          <label class="field-label">Año <span class="required">*</span></label>
          <input
            type="number"
            class="field-input"
            :class="{ 'has-error': errors.year && touched.year }"
            placeholder="ej. 1972"
            min="1888" :max="new Date().getFullYear() + 2"
            v-model="form.year"
            @blur="touch('year')"
            @input="touch('year')"
          />
          <span class="field-error" v-if="errors.year && touched.year">{{ errors.year }}</span>
        </div>

        <!-- POSTER URL -->
        <div class="field-group field-wide">
          <label class="field-label">URL del poster <span class="optional">(opcional)</span></label>
          <div class="poster-row">
            <input
              type="url"
              class="field-input"
              :class="{ 'has-error': errors.poster && touched.poster, 'is-valid': !errors.poster && touched.poster && form.poster }"
              placeholder="https://image.tmdb.org/..."
              v-model="form.poster"
              @blur="touch('poster')"
              @input="touch('poster')"
            />
            <div class="poster-thumb" v-if="posterPreview && !errors.poster">
              <img :src="posterPreview" alt="Preview" @error="posterPreview = null" />
            </div>
          </div>
          <span class="field-error" v-if="errors.poster && touched.poster">{{ errors.poster }}</span>
        </div>

        <!-- NOTES -->
        <div class="field-group field-wide">
          <label class="field-label">Notas personales <span class="optional">(opcional)</span></label>
          <textarea
            class="field-input field-textarea"
            placeholder="¿Qué te pareció? ¿Con quién la viste?"
            v-model="form.notes"
            rows="2"
          ></textarea>
        </div>

      </div>

      <div class="form-actions">
        <button class="btn-ghost" type="button" @click="$emit('form-close')">Cancelar</button>
        <button
          class="btn-primary"
          :class="{ 'is-loading': isSubmitting }"
          type="button"
          @click="submit"
          :disabled="isSubmitting"
        >
          <span v-if="!isSubmitting">Guardar película</span>
          <span v-else class="btn-spinner">●●●</span>
        </button>
      </div>
    </div>
  `
};

// ─── COMPONENT: MOVIE CARD ──────────────────────────────────────
const MovieCard = {
  name: 'MovieCard',
  props: {
    movie: { type: Object, required: true },
    index: { type: Number, default: 0 }
  },
  emits: ['delete-movie'],
  data() {
    return { confirmDelete: false };
  },
  computed: {
    ratingColor() {
      const r = this.movie.rating;
      if (r >= 8) return 'gold';
      if (r >= 6) return 'green';
      if (r >= 4) return 'amber';
      return 'red';
    },
    formattedRating() {
      return this.movie.rating.toFixed(1);
    },
    posterStyle() {
      if (this.movie.poster) {
        return { backgroundImage: `url(${this.movie.poster})` };
      }
      return {};
    },
    cardDelay() {
      return `${(this.index % 12) * 60}ms`;
    }
  },
  methods: {
    requestDelete() {
      this.confirmDelete = true;
      setTimeout(() => { this.confirmDelete = false; }, 3000);
    },
    confirmDeletion() {
      this.$emit('delete-movie', this.movie.id);
    }
  },
  template://html
  `
    <article
      class="movie-card"
      :style="{ animationDelay: cardDelay }"
    >
      <!-- POSTER -->
      <div class="card-poster" :style="posterStyle" :class="{ 'no-poster': !movie.poster }">
        <div class="card-poster-placeholder" v-if="!movie.poster">
          <span>{{ movie.title.charAt(0).toUpperCase() }}</span>
        </div>
        <div class="card-overlay">
          <div class="card-genre-badge">{{ movie.genre }}</div>
          <div
            class="card-rating-badge"
            :class="['rating-' + ratingColor]"
          >
            <span class="rating-num">{{ formattedRating }}</span>
            <span class="rating-slash">/10</span>
          </div>
        </div>
        <!-- ACTIONS -->
        <div class="card-actions-overlay">
          <div v-if="!confirmDelete">
            <button class="card-action-btn danger" @click.stop="requestDelete" title="Eliminar">
              🗑
            </button>
          </div>
          <div v-else class="confirm-delete-row">
            <span class="confirm-text">¿Seguro?</span>
            <button class="card-action-btn confirm-yes" @click.stop="confirmDeletion">Sí</button>
            <button class="card-action-btn confirm-no" @click.stop="confirmDelete = false">No</button>
          </div>
        </div>
      </div>

      <!-- INFO -->
      <div class="card-info">
        <h3 class="card-title">{{ movie.title }}</h3>
        <div class="card-meta">
          <span class="card-year" v-if="movie.year">{{ movie.year }}</span>
          <div class="card-stars">
            <span
              v-for="n in 5"
              :key="n"
              class="star"
              :class="{ lit: n <= Math.round(movie.rating / 2) }"
            >★</span>
          </div>
        </div>
        <p class="card-notes" v-if="movie.notes">{{ movie.notes }}</p>
      </div>
    </article>
  `
};

// ─── MAIN APP ───────────────────────────────────────────────────
createApp({
  components: { MovieForm, MovieCard },

  data() {
    return {
      movies: [],
      showForm: false,
      searchQuery: '',
      activeGenre: '',
      toast: { visible: false, message: '', type: 'success' }
    };
  },

  computed: {
    availableGenres() {
      const set = new Set(this.movies.map(m => m.genre));
      return [...set].sort();
    },
    filteredMovies() {
      return this.getFilteredMovies();
    },
    averageRating() {
      if (!this.movies.length) return '—';
      const avg = this.movies.reduce((acc, m) => acc + m.rating, 0) / this.movies.length;
      return avg.toFixed(1);
    }
  },

  methods: {
    getFilteredMovies() {
      let result = [...this.movies];
      if (this.activeGenre) {
        result = result.filter(m => m.genre === this.activeGenre);
      }
      if (this.searchQuery.trim()) {
        const q = this.searchQuery.toLowerCase().trim();
        result = result.filter(m =>
          m.title.toLowerCase().includes(q) ||
          m.genre.toLowerCase().includes(q)
        );
      }
      return result;
    },

    handleMovieAdded(movie) {
      this.movies.unshift(movie);
      this.saveToStorage();
      this.showForm = false;
      this.showToast(`"${movie.title}" agregada a tu colección.`, 'success');
    },

    handleDeleteMovie(id) {
      const movie = this.movies.find(m => m.id === id);
      this.movies = this.movies.filter(m => m.id !== id);
      this.saveToStorage();
      if (movie) this.showToast(`"${movie.title}" eliminada.`, 'info');
    },

    setGenre(genre) {
      this.activeGenre = genre;
    },

    clearFilters() {
      this.searchQuery = '';
      this.activeGenre = '';
    },

    toggleForm() {
      this.showForm = !this.showForm;
    },

    saveToStorage() {
      localStorage.setItem('cineverse_movies', JSON.stringify(this.movies));
    },

    loadFromStorage() {
      const stored = localStorage.getItem('cineverse_movies');
      if (stored) {
        try { this.movies = JSON.parse(stored); } catch { this.movies = []; }
      }
    },

    showToast(message, type = 'success') {
      this.toast = { visible: true, message, type };
      setTimeout(() => { this.toast.visible = false; }, 3200);
    }
  },

  mounted() {
    this.loadFromStorage();
  }

}).mount('#app');