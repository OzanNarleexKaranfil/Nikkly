export const countries = [
  'Afghanistan', 'Albania', 'Algeria', 'Argentina', 'Australia',
  'Austria', 'Azerbaijan', 'Bahrain', 'Bangladesh', 'Belgium',
  'Bosnia and Herzegovina', 'Brazil', 'Brunei', 'Bulgaria', 'Canada',
  'China', 'Denmark', 'Egypt', 'France', 'Germany',
  'Greece', 'India', 'Indonesia', 'Iran', 'Iraq',
  'Ireland', 'Italy', 'Japan', 'Jordan', 'Kazakhstan',
  'Kuwait', 'Lebanon', 'Libya', 'Malaysia', 'Maldives',
  'Morocco', 'Netherlands', 'Nigeria', 'Norway', 'Oman',
  'Pakistan', 'Palestine', 'Philippines', 'Poland', 'Qatar',
  'Russia', 'Saudi Arabia', 'Senegal', 'Singapore', 'Somalia',
  'South Africa', 'Spain', 'Sri Lanka', 'Sudan', 'Sweden',
  'Switzerland', 'Syria', 'Tajikistan', 'Thailand', 'Tunisia',
  'Turkey', 'Turkmenistan', 'Uganda', 'United Arab Emirates', 'United Kingdom',
  'United States', 'Uzbekistan', 'Yemen',
];

export const citiesByCountry: Record<string, string[]> = {
  'Turkey': [
    'Istanbul', 'Ankara', 'Izmir', 'Bursa', 'Antalya',
    'Adana', 'Gaziantep', 'Konya', 'Kayseri', 'Mersin',
    'Diyarbakir', 'Eskisehir', 'Samsun', 'Denizli', 'Sakarya',
  ],
  'United States': [
    'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix',
    'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose',
    'Austin', 'Jacksonville', 'Fort Worth', 'Columbus', 'Charlotte',
  ],
  'United Kingdom': [
    'London', 'Birmingham', 'Leeds', 'Glasgow', 'Sheffield',
    'Manchester', 'Edinburgh', 'Liverpool', 'Bristol', 'Cardiff',
    'Leicester', 'Coventry', 'Bradford', 'Belfast', 'Nottingham',
  ],
  'Canada': [
    'Toronto', 'Montreal', 'Vancouver', 'Calgary', 'Edmonton',
    'Ottawa', 'Winnipeg', 'Quebec City', 'Hamilton', 'Kitchener',
  ],
  'Germany': [
    'Berlin', 'Hamburg', 'Munich', 'Cologne', 'Frankfurt',
    'Stuttgart', 'Dusseldorf', 'Dortmund', 'Essen', 'Leipzig',
  ],
  'France': [
    'Paris', 'Marseille', 'Lyon', 'Toulouse', 'Nice',
    'Nantes', 'Strasbourg', 'Montpellier', 'Bordeaux', 'Lille',
  ],
  'Saudi Arabia': [
    'Riyadh', 'Jeddah', 'Mecca', 'Medina', 'Dammam',
    'Khobar', 'Tabuk', 'Buraidah', 'Khamis Mushait', 'Hofuf',
  ],
  'United Arab Emirates': [
    'Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah',
    'Fujairah', 'Umm Al Quwain', 'Al Ain',
  ],
  'Egypt': [
    'Cairo', 'Alexandria', 'Giza', 'Shubra El Kheima', 'Port Said',
    'Suez', 'Luxor', 'Mansoura', 'Tanta', 'Aswan',
  ],
  'Pakistan': [
    'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad',
    'Multan', 'Peshawar', 'Quetta', 'Sialkot', 'Gujranwala',
  ],
  'Bangladesh': [
    'Dhaka', 'Chittagong', 'Khulna', 'Rajshahi', 'Sylhet',
    'Rangpur', 'Barisal', 'Mymensingh', 'Comilla', 'Narayanganj',
  ],
  'Indonesia': [
    'Jakarta', 'Surabaya', 'Bandung', 'Medan', 'Semarang',
    'Makassar', 'Palembang', 'Tangerang', 'Depok', 'Bekasi',
  ],
  'Malaysia': [
    'Kuala Lumpur', 'George Town', 'Ipoh', 'Shah Alam', 'Petaling Jaya',
    'Johor Bahru', 'Malacca City', 'Kota Kinabalu', 'Kuching', 'Seremban',
  ],
  'Morocco': [
    'Casablanca', 'Rabat', 'Fes', 'Marrakech', 'Tangier',
    'Agadir', 'Meknes', 'Oujda', 'Kenitra', 'Tetouan',
  ],
  'India': [
    'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai',
    'Kolkata', 'Pune', 'Ahmedabad', 'Surat', 'Jaipur',
  ],
  'Australia': [
    'Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide',
    'Gold Coast', 'Canberra', 'Newcastle', 'Wollongong', 'Hobart',
  ],
};

export function getCitiesForCountry(country: string): string[] {
  return citiesByCountry[country] || [];
}

