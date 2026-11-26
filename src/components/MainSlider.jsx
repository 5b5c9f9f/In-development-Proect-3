import React from 'react';

import { Swiper, SwiperSlide } from 'swiper/react';

import { Navigation, Pagination, Autoplay } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

import './MainSlider.css';

function MainSlider() {
  return (
    <div className="slider-container">
      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        spaceBetween={20}       
        slidesPerView={1}        
        navigation={true}        
        pagination={{ clickable: true }} 
        autoplay={{ delay: 3000, disableOnInteraction: false }} 
        loop={true}            
        className="mySwiper"
      >
        <SwiperSlide>
          <div className="slide-item">
            <img src="https://cdn.toptop.ru/main_page_blocks/slider_promo_element_images/contents/000/000/061/original/content_1787933924.jpg?1787933924" alt="Товар 1" />
          </div>
        </SwiperSlide>

        <SwiperSlide>
          <div className="slide-item">
            <img src="https://cdn.toptop.ru/main_page_blocks/slider_promo_element_images/contents/000/000/061/original/content_1787933924.jpg?1787933924" alt="Товар 2" />
          </div>
        </SwiperSlide>
      </Swiper>
    </div>
  );
}

export default MainSlider;
