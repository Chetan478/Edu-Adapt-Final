import {
  getStudentAvatarIllustration,
  getStudentBannerIllustration,
} from '../../assets/images';
import { usePreferences } from '../../hooks/usePreferences';

export default function StudentIllustration({
  variant = 'banner',
  className = '',
  style = {},
  overrideGender,
}) {
  const { preferences } = usePreferences();
  const gender = overrideGender || preferences.genderIllustration;

  const src =
    variant === 'avatar'
      ? getStudentAvatarIllustration(gender)
      : getStudentBannerIllustration(gender);

  const altMap = {
    girl: 'Girl student studying illustration',
    boy: 'Boy student studying illustration',
    neutral: 'AI companion & student study illustration',
  };

  const isGirlBanner = variant === 'banner' && gender === 'girl';

  return (
    <img
      src={src}
      alt={altMap[gender] || altMap.neutral}
      className={`illustration-contain ${className}`}
      style={{
        ...(isGirlBanner ? { clipPath: 'inset(0 0 0 7%)' } : {}),
        ...style,
      }}
    />
  );
}
