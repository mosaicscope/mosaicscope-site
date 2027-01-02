/* Layouts taken out in January 2027 because they repeated another one: same picture arrangement and same reading
   order, only moved, mirrored, recoloured or reworded. Each line is a layout that stayed: the ones it stands in for.
   Saved magazines and themes that name a retired layout open with the one that stayed. */
window.StudioMagazineRetired = (function () {
  'use strict';
  const ROWS = `
bigtype: x_auscience_c6 x_nzpulp_c10 x_music_c7 x_architecture_c3 x_minimal_c4 x_street_c5
circle: x_photobook_c8
classic: x_auwestern_c1 x_ushero_c11
e_crop: x_nzpulp_c11 x_athletic_c11 x_kids_c5 x_street_c0
e_grunge: x_brutal_c10
e_idea: x_auwar_c9 x_nzweekly_c10 x_athletic_c2 x_kids_c1 x_garden_c8 x_motor_c7
e_memphis: x_ausport_c0 x_architecture_c11
e_minimal: x_travelmag_c8 x_kids_c2 x_garden_c7
e_numeral: x_nzpulp_c5 x_kahaniyan_c4 x_tamilpocket_c12 x_poetryq_c6 x_sciencej_c8 x_punk_c6 x_photobook_c4
e_poppy: x_auscience_c0 x_jasoosi_c9
e_quiet: x_garden_c2 x_garden_c9 x_gallery_c11 x_wellness_c3
e_studio: x_jasoosi_c8 x_athletic_c3 x_athletic_c4
e_weekly: i_weekly x_usweekly_c0
f_bleed: x_usdetective_c11 x_cafe_c6
f_bookends: x_aucrime_c4 x_aucrime_c6 x_ausport_c2 x_ausport_c10 x_kahaniyan_c10 x_lookbook_c5 x_lookbook_c7 x_punk_c2 x_wedding_c11 x_garden_c5 x_garden_c6
f_cathedral: i_jharokha x_punk_c11
f_contact: e_tiles x_fooddesk_c7 x_tech_c0 x_cinema_c8
f_corner: x_aucrime_c12 x_auscience_c8 x_auwar_c5 x_nzpulp_c6 x_nzweekly_c3 x_tamilpocket_c4 x_goyenda_c7 x_ushero_c1 x_ushero_c12 x_fooddesk_c6 x_fooddesk_c10 x_travelmag_c3 x_travelmag_c5 x_music_c11 x_athletic_c12 x_poetryq_c1 x_poetryq_c8 x_sciencej_c0 x_minimal_c1 x_minimal_c3 x_brutal_c5 x_seventies_c5 x_seventies_c11 x_seventies_c12 x_photobook_c1 x_kids_c0 x_kids_c4 x_garden_c12 x_gallery_c4 x_motor_c0 x_motor_c1 x_motor_c11 x_cinema_c9
f_diptych: f_triptych x_aucrime_c3 x_auwestern_c4 x_auwar_c3 x_goyenda_c2 x_usdetective_c7 x_travelmag_c9 x_athletic_c10 x_gallery_c6 x_cinema_c12
f_giant: e_gloss
f_index: x_nordic_c4
f_masthead: x_indiaarts_c5 x_french_c8
f_monolith: f_notes x_auwar_c2 x_wedding_c2
f_single: x_ausport_c4 x_shankar_c4 x_street_c8
f_spine: x_auwar_c12 x_tamilpocket_c0 x_goyenda_c6 x_usdetective_c1 x_usdetective_c2 x_lookbook_c3 x_fooddesk_c11 x_athletic_c7 x_sciencej_c2 x_minimal_c7 x_minimal_c10 x_seventies_c1 x_memphis_c5 x_tech_c7 x_wellness_c9 x_cafe_c7
f_weights: x_aucrime_c7 x_ausport_c5 x_ausport_c11 x_nzpulp_c7 x_tamilpocket_c2 x_tamilpocket_c5 x_ushero_c7 x_photobook_c0 x_tech_c5 x_wellness_c0 x_cinema_c3
full: x_independent_i5
grid: x_indiaarts_i9 x_usweekly_i7
i_blockprint: x_athletic_c0 x_punk_c8 x_photobook_c2 x_photobook_c7 x_kids_c9 x_garden_c3 x_street_c1
i_toran: x_aucrime_c1 x_auwestern_c7 x_auromance_c3 x_auscience_c2 x_auscience_c9 x_tamilpocket_c8 x_lookbook_c2 x_lookbook_c6 x_athletic_c6 x_poetryq_c2 x_memphis_c1 x_wedding_c12 x_gallery_c0 x_cafe_c5 x_cafe_c10
opener: x_iberian_i4 x_usweekly_i4 x_uscounter_i7 x_argentina_i3 x_argentina_i8 x_auromance_i3 x_auromance_i7 x_auwar_i7 x_nzpulp_i0 x_nzpulp_i1 x_nzweekly_i1 x_goyenda_i11 x_usdetective_i2 x_wedding_i7
portal: x_music_c3
quiet: f_stamp x_auwar_c7 x_architecture_c6 x_wellness_c11 x_cafe_c8
side: x_swiss_i5 x_auromance_i5 x_tamilpocket_i11 x_fooddesk_i10 x_motor_i2
split: x_japan_c8
stripe: f_slash w_rice x_punk_c7 x_punk_c9
w_airmail: x_gallery_c5
w_gridsystem: x_cafe_c3
w_northern: x_aucrime_c5 x_usweird_c9 x_memphis_c0
w_papel: x_ushero_c3
w_riviera: x_nzpulp_c4
x_andes_c5: x_cinema_c4
x_andes_c9: x_goyenda_c3
x_andes_i2: x_auwestern_i2 x_auwar_i5
x_architecture_i12: x_seventies_i5
x_architecture_i4: x_brutal_i8 x_garden_i11 x_street_i5 x_cafe_i7
x_argentina_i1: x_ausport_i7
x_argentina_i5: x_aucrime_i6 x_auwestern_i6 x_auromance_i2 x_auwar_i11 x_tamilpocket_i6
x_athletic_i0: x_athletic_i9
x_aucrime_c10: x_auwestern_c0 x_auwar_c4 x_tamilpocket_c7 x_shankar_c9 x_usdetective_c8 x_athletic_c1 x_architecture_c5 x_brutal_c4 x_brutal_c7 x_garden_c1 x_motor_c6 x_motor_c9
x_aucrime_c2: x_aucrime_c8 x_auwestern_c2 x_auwestern_c3 x_auwestern_c5 x_auromance_c2 x_auromance_c5 x_auromance_c6 x_auromance_c11 x_auromance_c12 x_auscience_c3 x_auscience_c7 x_auscience_c11 x_auwar_c6 x_auwar_c8 x_auwar_c10 x_ausport_c1 x_ausport_c8 x_nzpulp_c0 x_nzpulp_c9 x_nzweekly_c0 x_nzweekly_c8 x_jasoosi_c1 x_jasoosi_c5 x_jasoosi_c10 x_jasoosi_c12 x_kahaniyan_c0 x_kahaniyan_c1 x_kahaniyan_c2 x_kahaniyan_c5 x_kahaniyan_c6 x_kahaniyan_c7 x_kahaniyan_c11 x_tamilpocket_c9 x_shankar_c0 x_shankar_c5 x_shankar_c6 x_shankar_c7 x_goyenda_c1 x_goyenda_c5 x_goyenda_c10 x_goyenda_c11 x_usweird_c0 x_usweird_c1 x_usweird_c11 x_ushero_c6 x_ushero_c8 x_ushero_c10 x_usdetective_c3 x_usdetective_c5 x_usdetective_c9 x_lookbook_c0 x_travelmag_c4 x_travelmag_c11 x_music_c4 x_music_c5 x_architecture_c2 x_architecture_c7 x_sciencej_c3 x_sciencej_c4 x_minimal_c5 x_minimal_c6 x_minimal_c8 x_minimal_c9 x_minimal_c12 x_brutal_c0 x_seventies_c0 x_seventies_c2 x_seventies_c7 x_memphis_c2 x_memphis_c6 x_memphis_c8 x_memphis_c11 x_punk_c1 x_punk_c3 x_photobook_c5 x_wedding_c0 x_wedding_c5 x_wedding_c10 x_kids_c8 x_garden_c4 x_tech_c6 x_gallery_c3 x_wellness_c1 x_street_c2 x_street_c3 x_street_c7 x_street_c9 x_street_c10 x_motor_c3 x_motor_c8 x_motor_c10 x_cinema_c7 x_cinema_c11 x_cafe_c1
x_aucrime_i0: x_shankar_i1 x_goyenda_i2 x_usweird_i4 x_minimal_i0
x_aucrime_i1: x_aucrime_i9 x_shankar_i11
x_aucrime_i11: x_auscience_i6 x_goyenda_i10 x_usweird_i8 x_usdetective_i6 x_fooddesk_i5 x_memphis_i4
x_aucrime_i2: x_ausport_i9
x_aucrime_i3: x_aucrime_i8 x_auwar_i1 x_usdetective_i10
x_auromance_c0: x_auromance_c7 x_auromance_c9 x_kahaniyan_c3 x_usweird_c4 x_cafe_c2
x_auromance_i0: x_jasoosi_i11 x_tamilpocket_i10 x_sciencej_i4 x_cafe_i8
x_auromance_i11: x_nzweekly_i6 x_nzweekly_i7 x_shankar_i4 x_music_i11
x_auromance_i6: x_auromance_i9 x_tamilpocket_i4 x_goyenda_i3 x_usweird_i12 x_fooddesk_i0 x_fooddesk_i4 x_garden_i6
x_auromance_i8: x_jasoosi_i7
x_auscience_c10: x_usdetective_c0 x_punk_c10
x_auscience_c5: x_lookbook_c12 x_architecture_c4 x_architecture_c9 x_seventies_c3 x_seventies_c8 x_seventies_c10 x_punk_c12 x_kids_c11 x_gallery_c9 x_wellness_c10
x_auscience_i0: x_usweird_i3
x_auscience_i1: x_auscience_i10 x_sciencej_i10
x_auscience_i3: x_lookbook_i10
x_auscience_i5: x_ausport_i5 x_lookbook_i7 x_athletic_i1 x_memphis_i1 x_wellness_i11
x_auscience_i7: x_fooddesk_i6
x_ausport_i10: x_travelmag_i3 x_seventies_i1 x_photobook_i7
x_ausport_i11: x_shankar_i6 x_athletic_i10 x_memphis_i2 x_punk_i0 x_garden_i5
x_ausport_i6: x_shankar_i0
x_auwar_i4: x_poetryq_i7
x_auwestern_i0: x_photobook_i12
x_auwestern_i1: x_ausport_i1 x_kids_i0 x_motor_i12
x_auwestern_i10: x_auwestern_i12 x_auwar_i0 x_kahaniyan_i1 x_kahaniyan_i5 x_ushero_i1 x_ushero_i5 x_usdetective_i9 x_athletic_i11 x_poetryq_i5 x_poetryq_i8 x_sciencej_i0 x_street_i9 x_motor_i6 x_cafe_i0
x_auwestern_i11: x_athletic_i8 x_poetryq_i11
x_auwestern_i3: x_ushero_i3 x_seventies_i8 x_motor_i11
x_auwestern_i4: x_auwar_i8 x_nzweekly_i4 x_usdetective_i0 x_photobook_i5 x_photobook_i11
x_auwestern_i8: x_auromance_i10 x_fooddesk_i11 x_travelmag_i2 x_travelmag_i6 x_travelmag_i11 x_minimal_i11 x_brutal_i9 x_punk_i5 x_kids_i1 x_tech_i0 x_tech_i7 x_street_i7 x_cafe_i2
x_british_c1: x_brutal_c9
x_british_c2: x_nzpulp_c1 x_nzweekly_c7
x_british_c3: x_nzweekly_c1
x_british_c7: x_travelmag_c6 x_music_c6 x_poetryq_c0 x_photobook_c9 x_street_c6 x_cinema_c2
x_british_i5: x_auscience_i8 x_tech_i10
x_brutal_i10: x_motor_i4
x_brutal_i6: x_kids_i2 x_tech_i9
x_brutal_i7: x_gallery_i4
x_cuba_c6: x_auromance_c4 x_jasoosi_c2 x_jasoosi_c7 x_kahaniyan_c8 x_tamilpocket_c3 x_usweird_c6 x_poetryq_c10
x_fooddesk_c4: x_music_c0 x_music_c8 x_poetryq_c12 x_sciencej_c5 x_sciencej_c10 x_seventies_c4 x_memphis_c4 x_memphis_c7 x_wedding_c7 x_tech_c11 x_cafe_c4 x_cafe_c9 x_cafe_c11
x_fooddesk_c8: x_tech_c1
x_fooddesk_i1: x_fooddesk_i9 x_punk_i11 x_street_i2
x_fooddesk_i2: x_cinema_i2
x_fooddesk_i8: x_sciencej_i7 x_minimal_i4 x_brutal_i4 x_cafe_i6
x_french_c3: x_tamilpocket_c11 x_seventies_c9 x_garden_c0 x_tech_c3 x_gallery_c2
x_french_i9: x_punk_i10
x_goyenda_i0: x_usweird_i1 x_memphis_i0
x_goyenda_i5: x_brutal_i3 x_wedding_i6 x_cinema_i7
x_goyenda_i6: x_goyenda_i9 x_usweird_i5 x_music_i9 x_memphis_i9
x_goyenda_i7: x_lookbook_i2 x_sciencej_i5 x_seventies_i3 x_seventies_i6
x_iberian_i5: x_ausport_i12 x_cinema_i9
x_iberian_i7: x_aucrime_i5 x_auwestern_i9 x_auwar_i3 x_nzweekly_i12
x_independent_c8: x_ausport_c9 x_tech_c4
x_indiaarts_c0: x_japan_c7 x_italian_c2 x_nordic_c0 x_independent_c1 x_jasoosi_c6 x_architecture_c8 x_gallery_c1 x_wellness_c8
x_indiaarts_c1: x_usdetective_c10
x_indiaarts_c3: x_aucrime_c9 x_shankar_c1
x_indiaarts_c6: x_nzpulp_c3 x_nzweekly_c6 x_music_c1 x_tech_c9
x_indiaarts_c8: x_kahaniyan_c9 x_usdetective_c4 x_fooddesk_c5 x_garden_c11 x_cafe_c0
x_indiaarts_i1: x_kahaniyan_i11 x_tamilpocket_i7 x_lookbook_i6 x_architecture_i0 x_cinema_i4
x_indiaarts_i2: x_nordic_i0 x_auromance_i4 x_auscience_i11 x_ausport_i2 x_lookbook_i5 x_travelmag_i1 x_poetryq_i3 x_minimal_i10 x_memphis_i12 x_punk_i9 x_wedding_i4 x_garden_i1 x_wellness_i4
x_indiaarts_i5: x_usfashion_i9
x_indiaarts_i6: x_auscience_i2 x_sciencej_i12
x_italian_c8: x_poetryq_c3 x_sciencej_c6 x_photobook_c3
x_italian_i1: x_wellness_i7
x_italian_i5: x_wellness_i1
x_japan_c6: x_lookbook_c9
x_jasoosi_c3: x_usdetective_c6 x_music_c10
x_jasoosi_i0: x_travelmag_i9 x_music_i3 x_sciencej_i11 x_tech_i2 x_tech_i3
x_jasoosi_i10: x_shankar_i10 x_punk_i3 x_photobook_i2 x_gallery_i10 x_cinema_i3
x_jasoosi_i2: x_kahaniyan_i3 x_travelmag_i0 x_kids_i10
x_jasoosi_i3: x_shankar_i9 x_garden_i7
x_jasoosi_i5: x_kahaniyan_i8 x_usweird_i0 x_punk_i2
x_jasoosi_i6: x_photobook_i10 x_cafe_i3
x_jugend_c3: x_auwestern_c8 x_auwestern_c9 x_auwestern_c11 x_auromance_c1 x_shankar_c10 x_ushero_c0 x_poetryq_c11 x_kids_c6
x_jugend_i0: x_andes_i5
x_jugend_i7: x_street_i6
x_kahaniyan_i0: x_tamilpocket_i2 x_usdetective_i7 x_lookbook_i0 x_architecture_i11 x_motor_i7
x_kahaniyan_i12: x_music_i2 x_punk_i8 x_wellness_i6
x_kahaniyan_i2: x_motor_i10
x_kahaniyan_i4: x_ushero_i11 x_travelmag_i7 x_photobook_i0
x_kahaniyan_i9: x_usweird_i2
x_kids_i6: x_garden_i2 x_motor_i1 x_cafe_i12
x_lookbook_i1: x_gallery_i7
x_lookbook_i4: x_architecture_i10 x_kids_i11
x_lowlands_c0: x_lookbook_c10 x_architecture_c10 x_cinema_c10
x_lowlands_c9: x_shankar_c2 x_shankar_c3 x_wedding_c6
x_memphis_i6: x_photobook_i8 x_motor_i9
x_mexico_c0: x_nzpulp_c12 x_punk_c5
x_mexico_c1: x_aucrime_c0 x_motor_c5
x_mexico_c6: x_shankar_c8 x_street_c11
x_mexico_i2: x_street_i8
x_mexico_i7: x_poetryq_i1
x_minimal_i2: x_kids_i7 x_garden_i3 x_garden_i10
x_music_i0: x_athletic_i3 x_brutal_i0 x_brutal_i11
x_music_i10: x_seventies_i10
x_nordic_c3: x_auromance_c10 x_photobook_c10 x_gallery_c10
x_nordic_c5: x_lookbook_c4
x_nordic_i3: x_ausport_i4
x_nzpulp_i4: x_shankar_i12 x_usdetective_i1 x_usdetective_i5 x_lookbook_i9 x_minimal_i3
x_nzpulp_i5: x_nzpulp_i9
x_nzpulp_i6: x_kahaniyan_i7 x_kahaniyan_i10
x_nzpulp_i7: x_nzpulp_i8 x_nzpulp_i11 x_usweird_i11 x_minimal_i8
x_nzweekly_i0: x_usweird_i10 x_usdetective_i4
x_nzweekly_i11: x_brutal_i1 x_garden_i9
x_nzweekly_i8: x_nzweekly_i10 x_usdetective_i11 x_architecture_i5 x_architecture_i7 x_brutal_i12 x_cafe_i9
x_nzweekly_i9: x_travelmag_i4 x_garden_i8 x_cinema_i10
x_photobook_i6: x_street_i0
x_photomonthly_c4: x_aucrime_c11 x_nzweekly_c11 x_travelmag_c12 x_sciencej_c11 x_memphis_c9 x_photobook_c6 x_gallery_c8
x_photomonthly_c7: x_cinema_c1
x_photomonthly_c8: x_auwar_c0 x_usweird_c7 x_usweird_c8 x_usweird_c10 x_brutal_c1 x_garden_c10 x_tech_c2 x_motor_c2
x_photomonthly_i1: x_auwar_i9 x_music_i12
x_photomonthly_i6: x_auwar_i10
x_poetryq_i4: x_poetryq_i9 x_sciencej_i9
x_posterschools_c4: x_auscience_c1 x_jasoosi_c11
x_posterschools_c9: x_auwestern_c10 x_fooddesk_c3 x_architecture_c0
x_posterschools_i6: x_andes_i8 x_seventies_i9 x_memphis_i8
x_punk_i4: x_wedding_i8 x_wellness_i3 x_cafe_i10
x_sciencej_i6: x_punk_i1
x_seventies_i0: x_wellness_i0
x_shankar_i3: x_sciencej_i3 x_photobook_i9 x_cafe_i11
x_shankar_i7: x_poetryq_i10 x_minimal_i6
x_swiss_c6: x_nzpulp_c2
x_tamilletters_c6: x_ausport_c3
x_tamilpocket_c10: x_architecture_c1
x_tamilpocket_c6: x_shankar_c11 x_usweird_c5 x_ushero_c9 x_lookbook_c1 x_music_c2 x_poetryq_c4 x_brutal_c11
x_tamilpocket_i0: x_ushero_i2
x_tamilpocket_i8: x_seventies_i11
x_tamilpocket_i9: x_memphis_i10
x_tamilweekly_c0: x_french_c5
x_tamilweekly_c3: x_tamilpocket_c1 x_goyenda_c0 x_cinema_c6
x_tamilweekly_c5: x_auromance_c8 x_ausport_c6 x_lookbook_c11 x_fooddesk_c2 x_minimal_c0 x_minimal_c11 x_seventies_c6
x_tamilweekly_i2: x_auscience_i9 x_nzweekly_i5
x_tech_i6: x_gallery_i6
x_tech_i8: x_cafe_i4
x_travelmag_i10: x_architecture_i6 x_wedding_i11 x_gallery_i8
x_travelmag_i5: x_athletic_i7 x_poetryq_i6 x_wedding_i3
x_uscounter_c1: x_auwestern_c6 x_auscience_c4 x_ausport_c7 x_nzweekly_c2 x_nzweekly_c4 x_nzweekly_c5 x_nzweekly_c9 x_jasoosi_c0 x_jasoosi_c4 x_goyenda_c12 x_usweird_c3 x_ushero_c4 x_lookbook_c8 x_fooddesk_c1 x_fooddesk_c9 x_travelmag_c0 x_travelmag_c7 x_music_c9 x_athletic_c8 x_poetryq_c7 x_poetryq_c9 x_sciencej_c1 x_sciencej_c9 x_minimal_c2 x_brutal_c8 x_memphis_c3 x_memphis_c10 x_punk_c0 x_photobook_c11 x_wedding_c1 x_wedding_c4 x_wedding_c8 x_kids_c7 x_kids_c10 x_tech_c10 x_wellness_c2 x_wellness_c4 x_wellness_c5 x_wellness_c6 x_wellness_c7 x_street_c12 x_cinema_c0
x_uscounter_c4: x_auwar_c1 x_goyenda_c9 x_usweird_c2 x_fooddesk_c0 x_athletic_c9 x_brutal_c2 x_wedding_c3
x_usdetective_i3: x_memphis_i11
x_usdetective_i8: x_usdetective_i12
x_usfashion_c3: x_usfashion_c4
x_usfashion_c5: x_nzpulp_c8
x_usfashion_c8: x_motor_c4
x_usfashion_i1: x_brazil_i3
x_ushero_c2: x_sciencej_c7
x_ushero_c5: x_travelmag_c10 x_brutal_c6
x_ushero_i0: x_memphis_i5
x_ushero_i10: x_wedding_i1
x_ushero_i4: x_poetryq_i0 x_minimal_i5 x_kids_i5 x_gallery_i3 x_wellness_i2
x_ushero_i7: x_ushero_i9 x_fooddesk_i12
x_ushero_i8: x_motor_i0 x_motor_i3
x_usidea_c0: x_poetryq_c5
x_usidea_c8: x_punk_c4 x_cinema_c5
x_usweekly_i3: x_aucrime_i4
x_usweekly_i5: x_fooddesk_i3
x_usweird_i6: x_travelmag_i8
x_usweird_i7: x_sciencej_i8
x_usweird_i9: x_minimal_i9
x_wedding_c9: x_kids_c3 x_gallery_c7 x_gallery_c12
x_wedding_i0: x_motor_i5
x_wedding_i10: x_street_i10
x_wedding_i2: x_street_i4
x_wedding_i9: x_cinema_i0
`;
  const now = {};
  ROWS.trim().split('\n').forEach(l => { const [kept, list] = l.split(': '); list.split(' ').forEach(k => { now[k] = kept; }); });
  return { now, live: (k) => now[k] || k };
})();
