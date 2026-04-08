import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://orvbyziqaxxtjkhuhgif.supabase.co',
  'sb_publishable_0CtneFi69KMdSAQ1Djh7QQ_9JD52xCN'
)

const trees = [
  { lat: 41.9028, lng: 12.4964, species: 'Pinus pinea', common_name: 'Pino domestico', photo_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Pinus_pinea_forest.jpg/640px-Pinus_pinea_forest.jpg', species_confidence: 0.94 },
  { lat: 41.8960, lng: 12.4820, species: 'Quercus ilex', common_name: 'Leccio', photo_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Quercus_ilex_kz1.jpg/640px-Quercus_ilex_kz1.jpg', species_confidence: 0.88 },
  { lat: 41.9100, lng: 12.5100, species: 'Platanus hispanica', common_name: 'Platano', photo_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/Platanus_x_hispanica_JPG1.jpg/640px-Platanus_x_hispanica_JPG1.jpg', species_confidence: 0.91 },
  { lat: 45.4654, lng: 9.1859, species: 'Tilia cordata', common_name: 'Tiglio', photo_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Tilia_cordata_-_K%C3%B6hler%E2%80%93s_Medizinal-Pflanzen-137.jpg/640px-Tilia_cordata_-_K%C3%B6hler%E2%80%93s_Medizinal-Pflanzen-137.jpg', species_confidence: 0.87 },
  { lat: 45.4720, lng: 9.1920, species: 'Acer platanoides', common_name: 'Acero riccio', photo_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Acer_platanoides_in_Norway.jpg/640px-Acer_platanoides_in_Norway.jpg', species_confidence: 0.82 },
  { lat: 43.7696, lng: 11.2558, species: 'Cupressus sempervirens', common_name: 'Cipresso', photo_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Cupressus_sempervirens_Horizontalis_2.jpg/640px-Cupressus_sempervirens_Horizontalis_2.jpg', species_confidence: 0.96 },
  { lat: 43.7750, lng: 11.2490, species: 'Olea europaea', common_name: 'Olivo', photo_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Olivenbaum.jpg/640px-Olivenbaum.jpg', species_confidence: 0.93 },
  { lat: 40.8518, lng: 14.2681, species: 'Ficus microcarpa', common_name: 'Ficus', photo_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Ficus_benjamina2.jpg/640px-Ficus_benjamina2.jpg', species_confidence: 0.79 },
  { lat: 40.8560, lng: 14.2750, species: 'Pinus pinea', common_name: 'Pino domestico', photo_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/Pinus_pinea_forest.jpg/640px-Pinus_pinea_forest.jpg', species_confidence: 0.90 },
  { lat: 45.0703, lng: 7.6869, species: 'Quercus robur', common_name: 'Farnia', photo_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/Quercus_robur_185-188.jpg/640px-Quercus_robur_185-188.jpg', species_confidence: 0.85 },
]

const { data, error } = await supabase.from('trees').insert(
  trees.map(t => ({ ...t, status: 'approved' }))
)

if (error) {
  console.error('Errore:', error.message)
} else {
  console.log(`Inseriti ${trees.length} alberi di test!`)
}
