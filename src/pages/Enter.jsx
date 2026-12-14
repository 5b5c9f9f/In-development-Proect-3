import '../styles/Enter.css'
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Enter() {
  const [activeTab, setActiveTab] = useState('login'); 
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');

  const [usernameError, setUsernameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const validateUsername = (value) => {
    setUsername(value);
    if (activeTab === 'login') return;

    if (!value) {
      setUsernameError('Имя пользователя обязательно');
      return;
    }

    if (value.length < 3 || value.length > 20) {
      setUsernameError('Имя пользователя должно быть от 3 до 20 символов');
      return;
    }

    let hasInvalidChar = false;
    for (let char of value) {
      const code = char.charCodeAt(0);
      const isLowercase = code >= 97 && code <= 122;
      const isUppercase = code >= 65 && code <= 90;
      const isDigit = code >= 48 && code <= 57;

      if (!isLowercase && !isUppercase && !isDigit) {
        hasInvalidChar = true;
        break;
      }
    }

    if (hasInvalidChar) {
      setUsernameError('Можно использовать только английские буквы и цифры');
    } else {
      setUsernameError('');
    }
  };

  const validateEmail = (value) => {
    setEmail(value);

    if (activeTab === 'login') {
      if (!value.trim()) {
        setEmailError('Введите e-mail или логин');
        return;
      }

      if (value.length < 3) {
        setEmailError('Логин должен быть не менее 3 символов');
        return;
      }

      let hasForbiddenChar = false;
      if (!value.includes('@')) {
        for (let char of value) {
          const code = char.charCodeAt(0);
          const isLowercase = code >= 97 && code <= 122;
          const isUppercase = code >= 65 && code <= 90;
          const isDigit = code >= 48 && code <= 57;
          
          if (!isLowercase && !isUppercase && !isDigit) {
            hasForbiddenChar = true;
            break;
          }
        }
      }

      if (hasForbiddenChar) {
        setEmailError('Логин может содержать только английские буквы и цифры');
      } else {
        setEmailError('');
      }
      return;
    }

    if (!value) {
      setEmailError('E-mail обязателен');
      return;
    }

    const hasAt = value.includes('@');
    const hasDot = value.includes('.', value.indexOf('@'));

    if (!hasAt || !hasDot || value.startsWith('@') || value.endsWith('.')) {
      setEmailError('Некорректный формат почты (например, user@mail.com)');
    } else {
      setEmailError('');
    }
  };

  const validatePassword = (value) => {
    setPassword(value);
    
    if (!value) {
      setPasswordError('Пароль обязателен');
      return;
    }

    let hasSpace = false;
    for (let char of value) {
      if (char === ' ') {
        hasSpace = true;
        break;
      }
    }

    if (hasSpace) {
      setPasswordError('В пароле нельзя использовать пробелы');
      return;
    }

    if (value.length < 6) {
      setPasswordError('Пароль должен быть не менее 6 символов');
      return;
    }

    if (activeTab === 'login') {
      setPasswordError('');
      return;
    }

    let hasLetter = false;
    let hasDigit = false;

    for (let char of value) {
      if (isNaN(char) && char !== ' ') hasLetter = true;
      if (!isNaN(char) && char !== ' ') hasDigit = true;
    }

    if (!hasLetter) {
      setPasswordError('Пароль должен содержать хотя бы одну букву');
    } else if (!hasDigit) {
      setPasswordError('Пароль должен содержать хотя бы одну цифру');
    } else {
      setPasswordError('');
    }
  };

  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   setFormError('');

  //   if (activeTab === 'register' && (usernameError || emailError || passwordError || !username || !email || !password)) {
  //     setFormError('Пожалуйста, исправьте ошибки в форме');
  //     return;
  //   }
  //   if (activeTab === 'login' && (!email || !password || emailError || passwordError || email.length < 3 || password.length < 6)) {
  //     setFormError('Заполните все поля для входа без ошибок');
  //     return;
  //   }

  //   setLoading(true);

  //   const destignation = activeTab === 'login' 
  //     ? '/wp-json/custom/v1/login' 
  //     : '/wp-json/custom/v1/register';

  //   const data = activeTab === 'login'
  //     ? { email, password }
  //     : { username, email, password };

  //   try {
  //     const res = await fetch(destignation, {
  //       method: 'POST',
  //       headers: {
  //         'Content-Type': 'application/json',
  //       },
  //       body: JSON.stringify(data),
  //     });

  //     const data = await res.json();

  //     if (!res.ok) throw new Error(data.message || 'Ошибка авторизации');

  //     localStorage.setItem('shop_user', JSON.stringify(data.user));

  //     navigate('/Shop');
  //   } catch (err) {
  //     setFormError(`Ошибка соединения (${err.message})`);
  //   } finally {
  //     setLoading(false);
  //   }
  // };



   //GGVP GGVP@mail.ru 123098bcd

   const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (activeTab === 'register' && (usernameError || emailError || passwordError || !username || !email || !password)) {
      setFormError('Пожалуйста, исправьте ошибки в форме');
      return;
    }
    if (activeTab === 'login' && (!email || !password || emailError || passwordError || email.length < 3 || password.length < 6)) {
      setFormError('Заполните все поля для входа без ошибок');
      return;
    }

    setLoading(true);

    const destignation = activeTab === 'login' 
      ? '/wp-json/custom/v1/login' 
      : '/wp-json/custom/v1/register';

    const sendData = activeTab === 'login'
      ? { email, password }
      : { username, email, password };

    try {
      // console.log(JSON.stringify(sendData));
      const res = await fetch(destignation, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(sendData),
      });

      // console.log(res);
      // console.log(res.message);

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Ошибка авторизации');

      localStorage.setItem('shop_user', JSON.stringify(data.user));

      navigate('/Shop');
    } catch (err) {
      setFormError(err.message || 'Ошибка соединения с сервером');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setEmail('');
    setPassword('');
    setUsername('');
    setEmailError('');
    setPasswordError('');
    setUsernameError('');
    setFormError('');
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div className="auth-tabs">
          <button 
            type="button" 
            className={`auth-tab-btn ${activeTab === 'login' ? 'active' : ''}`}
            onClick={() => handleTabChange('login')}
          >
            Войти
          </button>
          <button 
            type="button" 
            className={`auth-tab-btn ${activeTab === 'register' ? 'active' : ''}`}
            onClick={() => handleTabChange('register')}
          >
            Регистрация
          </button>
        </div>

        {formError && <div className="auth-error-msg">{formError}</div>}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {activeTab === 'register' && (
            <div className="form-group">
              <label>Имя пользователя</label>
              <input 
                type="text" 
                placeholder="Придумайте никнейм"
                value={username}
                onChange={(e) => validateUsername(e.target.value)}
                style={{ borderColor: usernameError ? '#e04444' : '#dcdcdc' }}
              />
              {usernameError && <span className="field-error-text">{usernameError}</span>}
            </div>
          )}

          <div className="form-group">
            <label>{activeTab === 'login' ? 'E-mail / Логин' : 'E-mail'}</label>
            <input 
              type="text" 
              placeholder="example@mail.com"
              value={email}
              onChange={(e) => validateEmail(e.target.value)}
              style={{ borderColor: emailError ? '#e04444' : '#dcdcdc' }}
            />
            {emailError && <span className="field-error-text">{emailError}</span>}
          </div>

          <div className="form-group">
            <label>Пароль</label>
            <input 
              type="password" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => validatePassword(e.target.value)}
              style={{ borderColor: passwordError ? '#e04444' : '#dcdcdc' }}
            />
            {passwordError && <span className="field-error-text">{passwordError}</span>}
          </div>

          {/* {activeTab === 'login' && (
            <div className="forgot-password-link">
              <a href="#forgot">Забыли пароль?</a>
            </div>
          )} */}

          <button 
            type="submit" 
            className="auth-submit-btn" 
            disabled={loading || !!emailError || !!passwordError || (activeTab === 'register' && !!usernameError)}
          >
            {loading ? 'Загрузка...' : activeTab === 'login' ? 'ВОЙТИ В ПРОФИЛЬ' : 'ЗАРЕГИСТРИРОВАТЬСЯ'}
          </button>
        </form>
      </div>
    </div>
  );
}

