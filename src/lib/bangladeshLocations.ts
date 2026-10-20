export interface LocationHierarchy {
  [division: string]: {
    [district: string]: string[];
  };
}

export const BANGLADESH_LOCATIONS: LocationHierarchy = {
  Dhaka: {
    'Dhaka': ['Dhanmondi', 'Gulshan', 'Mirpur', 'Uttara', 'Mohammadpur', 'Motijheel', 'Tejgaon', 'Paltan', 'Badda', 'Savar', 'Keraniganj', 'Dhamrai', 'Nawabganj', 'Dohar'],
    'Gazipur': ['Gazipur Sadar', 'Kaliakair', 'Kapasia', 'Sreepur', 'Kaliganj', 'Tongi'],
    'Narayanganj': ['Narayanganj Sadar', 'Bandar', 'Rupganj', 'Sonargaon', 'Araihazar'],
    'Tangail': ['Tangail Sadar', 'Mirzapur', 'Madhupur', 'Ghatail', 'Kalihati', 'Sakhipur', 'Bhuapur', 'Gopalpur', 'Delduar', 'Nagarpur'],
    'Kishoreganj': ['Kishoreganj Sadar', 'Bhairab', 'Bajitpur', 'Katiadi', 'Kuliarchar', 'Pakundia', 'Karimganj', 'Tarail', 'Hossainpur', 'Itna', 'Mithamain', 'Nikli', 'Austagram'],
    'Manikganj': ['Manikganj Sadar', 'Singair', 'Saturia', 'Shivalaya', 'Ghior', 'Harirampur', 'Daulatpur'],
    'Munshiganj': ['Munshiganj Sadar', 'Sreenagar', 'Sirajdikhan', 'Louhajang', 'Tongibari', 'Gazaria'],
    'Narsingdi': ['Narsingdi Sadar', 'Palash', 'Shibpur', 'Belabo', 'Monohardi', 'Raipura'],
    'Faridpur': ['Faridpur Sadar', 'Boalmari', 'Alfadanga', 'Madhukhali', 'Bhanga', 'Nagarkanda', 'Charbhadrasan', 'Sadarpur', 'Saltha'],
    'Gopalganj': ['Gopalganj Sadar', 'Kashiani', 'Kotalipara', 'Muksudpur', 'Tungipara'],
    'Madaripur': ['Madaripur Sadar', 'Shibchar', 'Kalkini', 'Rajoir', 'Dasar'],
    'Rajbari': ['Rajbari Sadar', 'Goalanda', 'Pangsha', 'Baliakandi', 'Kalukhali'],
    'Shariatpur': ['Shariatpur Sadar', 'Damudya', 'Naria', 'Janjira', 'Bhedarganj', 'Gosairhat'],
  },
  Chittagong: {
    'Chittagong (Chattogram)': ['Kotwali', 'Panchlaish', 'Pahartali', 'Halishahar', 'Double Mooring', 'Bakalia', 'Patenga', 'Hathazari', 'Sitakunda', 'Mirsharai', 'Patiya', 'Raozan', 'Rangunia', 'Boalkhali', 'Anwara', 'Chandanaish', 'Satkania', 'Lohagara', 'Banshkhali', 'Sandwip'],
    "Cox's Bazar": ["Cox's Bazar Sadar", 'Ramu', 'Chakaria', 'Pekua', 'Ukhia', 'Teknaf', 'Maheshkhali', 'Kutubdia'],
    'Cumilla': ['Cumilla Adarsha Sadar', 'Cumilla Sadar Dakshin', 'Barura', 'Brahmanpara', 'Burichang', 'Chandina', 'Chauddagram', 'Daudkandi', 'Debidwar', 'Homna', 'Laksam', 'Muradnagar', 'Nangalkot', 'Titas', 'Meghna', 'Monohargonj', 'Lalmai'],
    'Feni': ['Feni Sadar', 'Chhagalnaiya', 'Daganbhuiyan', 'Parshuram', 'Fulgazi', 'Sonagazi'],
    'Brahmanbaria': ['Brahmanbaria Sadar', 'Kasba', 'Nasirnagar', 'Nabinagar', 'Bancharampur', 'Sarail', 'Ashuganj', 'Akhaura', 'Bijoynagar'],
    'Noakhali': ['Noakhali Sadar', 'Begumganj', 'Chatkhil', 'Companiganj', 'Hatiya', 'Senbagh', 'Subarnachar', 'Kabirhat', 'Sonaimuri'],
    'Chandpur': ['Chandpur Sadar', 'Faridganj', 'Haimchar', 'Haziganj', 'Kachua', 'Matlab Dakshin', 'Matlab Uttar', 'Shahrasti'],
    'Lakshmipur': ['Lakshmipur Sadar', 'Raipur', 'Ramganj', 'Ramgati', 'Kamalnagar'],
    'Rangamati': ['Rangamati Sadar', 'Kaptai', 'Kawkhali', 'Baghaichhari', 'Barkal', 'Langadu', 'Rajasthali', 'Belaichhari', 'Juraichhari', 'Naniarchar'],
    'Bandarban': ['Bandarban Sadar', 'Ruma', 'Thanchi', 'Rowangchhari', 'Lama', 'Alikadam', 'Naikhongchhari'],
    'Khagrachhari': ['Khagrachhari Sadar', 'Dighinala', 'Panchhari', 'Mahalchhari', 'Matiranga', 'Manikchhari', 'Ramgarh', 'Lakshmichhari', 'Guimara'],
  },
  Rajshahi: {
    'Rajshahi': ['Boalia', 'Motihar', 'Rajpara', 'Shah Makhdum', 'Godagari', 'Tanore', 'Mohanpur', 'Bagmara', 'Durgapur', 'Puthia', 'Charghat', 'Bagha'],
    'Bogura': ['Bogura Sadar', 'Shibganj', 'Sariakandi', 'Sonatala', 'Dhunat', 'Sherpur', 'Nandigram', 'Kahaloo', 'Dupchanchia', 'Adamdighi', 'Shajahanpur'],
    'Pabna': ['Pabna Sadar', 'Ishwardi', 'Atgharia', 'Bera', 'Bhangura', 'Chatmohar', 'Faridpur', 'Santhia', 'Sujanagar'],
    'Sirajganj': ['Sirajganj Sadar', 'Kazipur', 'Ullapara', 'Shahjadpur', 'Raiganj', 'Tarash', 'Belkuchi', 'Kamarkhanda', 'Chauhali'],
    'Naogaon': ['Naogaon Sadar', 'Mohadevpur', 'Patnitala', 'Dhamoirhat', 'Badalgachhi', 'Manda', 'Niamatpur', 'Atrai', 'Raninagar', 'Porsha', 'Sapahar'],
    'Natore': ['Natore Sadar', 'Baraigram', 'Gurudaspur', 'Lalpur', 'Singra', 'Bagatipara', 'Naldanga'],
    'Chapainawabganj': ['Chapainawabganj Sadar', 'Shibganj', 'Gomastapur', 'Nachole', 'Bholahat'],
    'Joypurhat': ['Joypurhat Sadar', 'Panchbibi', 'Khetlal', 'Kalai', 'Akkelpur'],
  },
  Khulna: {
    'Khulna': ['Khulna Sadar', 'Sonadanga', 'Khalishpur', 'Daulatpur', 'Khan Jahan Ali', 'Batiaghata', 'Dacope', 'Dumuria', 'Dighalia', 'Koyra', 'Paikgachha', 'Phultala', 'Rupsha', 'Terokhada'],
    'Jashore': ['Jashore Sadar', 'Jhikargachha', 'Chaugachha', 'Bagherpara', 'Manirampur', 'Keshabpur', 'Abhaynagar', 'Sharsha'],
    'Satkhira': ['Satkhira Sadar', 'Assasuni', 'Debhata', 'Kalaroa', 'Kaliganj', 'Shyamnagar', 'Tala'],
    'Bagerhat': ['Bagerhat Sadar', 'Fakirhat', 'Mollahat', 'Kachua', 'Rampal', 'Mongla', 'Morrelganj', 'Sarankhola', 'Chitalmari'],
    'Kushtia': ['Kushtia Sadar', 'Kumarkhali', 'Khoksa', 'Mirpur', 'Bheramara', 'Daulatpur'],
    'Jhenaidah': ['Jhenaidah Sadar', 'Harinakunda', 'Kaliganj', 'Kotchandpur', 'Maheshpur', 'Shailkupa'],
    'Chuadanga': ['Chuadanga Sadar', 'Alamdanga', 'Damurhuda', 'Jibannagar'],
    'Meherpur': ['Meherpur Sadar', 'Gangni', 'Mujibnagar'],
    'Magura': ['Magura Sadar', 'Mohammadpur', 'Shalikha', 'Sreepur'],
    'Narail': ['Narail Sadar', 'Lohagara', 'Kalia'],
  },
  Barisal: {
    'Barishal': ['Barishal Sadar', 'Bakerganj', 'Babuganj', 'Wazirpur', 'Banaripara', 'Gournadi', 'Agailjhara', 'Mehendiganj', 'Muladi', 'Hizla'],
    'Patuakhali': ['Patuakhali Sadar', 'Dumki', 'Mirzaganj', 'Bauphal', 'Galachipa', 'Dashmina', 'Kalapara', 'Rangabali'],
    'Bhola': ['Bhola Sadar', 'Burhanuddin', 'Char Fasson', 'Daulatkhan', 'Lalmohan', 'Manpura', 'Tazumuddin'],
    'Pirojpur': ['Pirojpur Sadar', 'Bhandaria', 'Mathbaria', 'Kawkhali', 'Nazirpur', 'Nesarabad (Swarupkati)', 'Indurkani'],
    'Barguna': ['Barguna Sadar', 'Amtali', 'Betagi', 'Bamna', 'Patharghata', 'Taltali'],
    'Jhalokati': ['Jhalokati Sadar', 'Kathalia', 'Nalchity', 'Rajapur'],
  },
  Sylhet: {
    'Sylhet': ['Sylhet Sadar', 'Beanibazar', 'Golapganj', 'Companiganj', 'Fenchuganj', 'Balaganj', 'Biswanath', 'Gowainghat', 'Jaintiapur', 'Kanaighat', 'Zakiganj', 'Dakshin Surma', 'Osmani Nagar'],
    'Moulvibazar': ['Moulvibazar Sadar', 'Sreemangal', 'Kamalganj', 'Kulaura', 'Rajnagar', 'Barlekha', 'Juri'],
    'Habiganj': ['Habiganj Sadar', 'Nabiganj', 'Madhabpur', 'Chunarughat', 'Bahubal', 'Baniachong', 'Ajmiriganj', 'Lakhai', 'Shayestaganj'],
    'Sunamganj': ['Sunamganj Sadar', 'Chhatak', 'Jagannathpur', 'Dowarabazar', 'Tahirpur', 'Jamalganj', 'Dharampasha', 'Shantiganj', 'Derai', 'Sullah', 'Bishwamvarpur', 'Madhyanagar'],
  },
  Rangpur: {
    'Rangpur': ['Rangpur Sadar', 'Badarganj', 'Gangachhara', 'Kaunia', 'Mithapukur', 'Pirgachha', 'Pirganj', 'Taraganj'],
    'Dinajpur': ['Dinajpur Sadar', 'Birganj', 'Biral', 'Bochaganj', 'Chirirbandar', 'Fulbari', 'Ghoraghat', 'Hakimpur', 'Kaharole', 'Khansama', 'Nawabganj', 'Parbatipur'],
    'Kurigram': ['Kurigram Sadar', 'Nageshwari', 'Bhurungamari', 'Phulbari', 'Rajarhat', 'Ulipur', 'Chilmari', 'Rowmari', 'Char Rajibpur'],
    'Gaibandha': ['Gaibandha Sadar', 'Sadullapur', 'Gobindaganj', 'Sundarganj', 'Palashbari', 'Saghata', 'Phulchhari'],
    'Nilphamari': ['Nilphamari Sadar', 'Saidpur', 'Jaldhaka', 'Kishoreganj', 'Domar', 'Dimla'],
    'Lalmonirhat': ['Lalmonirhat Sadar', 'Aditmari', 'Kaliganj', 'Hatibandha', 'Patgram'],
    'Thakurgaon': ['Thakurgaon Sadar', 'Pirganj', 'Ranisankail', 'Haripur', 'Baliadangi'],
    'Panchagarh': ['Panchagarh Sadar', 'Boda', 'Debiganj', 'Atwari', 'Tetulia'],
  },
  Mymensingh: {
    'Mymensingh': ['Mymensingh Sadar', 'Muktagachha', 'Trishal', 'Bhaluka', 'Phulpur', 'Haluaghat', 'Gafargaon', 'Gouripur', 'Ishwarganj', 'Nandail', 'Dhobaura', 'Tara Khanda'],
    'Jamalpur': ['Jamalpur Sadar', 'Melandaha', 'Islampur', 'Dewanganj', 'Sarishabari', 'Madarganj', 'Bakshiganj'],
    'Netrokona': ['Netrokona Sadar', 'Barhatta', 'Durgapur', 'Kendua', 'Atpara', 'Madan', 'Khaliajuri', 'Kalmakanda', 'Mohanganj', 'Purbadhala'],
    'Sherpur': ['Sherpur Sadar', 'Nakla', 'Nalitabari', 'Sreebardi', 'Jhenaigati'],
  },
};

export const COUNTRIES = [
  'Bangladesh',
  'United Kingdom',
  'United States',
  'Canada',
  'Australia',
  'Malaysia',
  'Saudi Arabia',
  'United Arab Emirates',
  'Qatar',
  'Singapore',
  'Other',
];

export const EDUCATION_LEVELS = [
  'Primary School (Classes 1-5)',
  'Junior Secondary (Classes 6-8)',
  'Secondary School Certificate (SSC / O-Level)',
  'Higher Secondary Certificate (HSC / A-Level)',
  'Diploma in Engineering / Technical',
  "Bachelor's Degree (Honours / Pass)",
  "Master's Degree (Post-Graduation)",
  'Doctorate / PhD',
  'Other Professional Qualification',
];
